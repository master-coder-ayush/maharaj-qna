import os
import psycopg2
import numpy as np
from dotenv import load_dotenv
from sentence_transformers import SentenceTransformer

load_dotenv()

# ============================================================
# Local Models Configuration
# ============================================================
MODELS = {
    "bge-m3": "./models/bge-m3",
    "bhasha-embed": "./models/bhasha-embed",
    "hinglish-minilm": "./models/hinglish-minilm",
    "multilingual-e5": "./models/multilingual-e5",
}

STRATEGIES = ["question_only", "question_and_answer"]

def get_db_connection():
    return psycopg2.connect(
        os.getenv(
            "DATABASE_URL",
            "postgresql://user:password@localhost:5432/maharaj_db"
        )
    )

def encode_query(model, text: str, model_name: str):
    """Encodes query text applying model-specific prefixes and normalization."""
    if model_name == "multilingual-e5" and not text.startswith("query: "):
        text = f"query: {text}"

    return model.encode(
        text,
        normalize_embeddings=True
    ).tolist()

def ensure_model_registered(cur, model_name: str, dimension: int, local_path: str):
    """Guarantees model exists in embedding_models so foreign key in eval_runs does not fail."""
    cur.execute("SELECT dimensions FROM embedding_models WHERE id = %s;", (model_name,))
    row = cur.fetchone()

    if not row:
        cur.execute("""
            INSERT INTO embedding_models (id, dimensions, description)
            VALUES (%s, %s, %s);
        """, (model_name, dimension, f"Local model: {local_path}"))
        print(f"Registered '{model_name}' ({dimension}d) in embedding_models.")

def main():
    conn = get_db_connection()
    cur = conn.cursor()

    try:
        # 1. Fetch test cases from eval_test_cases once
        cur.execute("""
            SELECT id, query_text, expected_chapter_id, language_type 
            FROM eval_test_cases 
            ORDER BY id ASC;
        """)
        test_cases = cur.fetchall()

        if not test_cases:
            print("No test queries found in 'eval_test_cases'. Run ingest_test_queries.js first.")
            return

        print(f"Loaded {len(test_cases)} test cases from 'eval_test_cases'.")
        print(f"Evaluating {len(MODELS)} models across {len(STRATEGIES)} strategies...\n")

        scoreboard = []

        # 2. Iterate through each model
        for model_name, local_path in MODELS.items():
            if not os.path.isdir(local_path):
                print(f"[SKIP] Model folder not found for '{model_name}' at: {local_path}")
                continue

            print("=" * 70)
            print(f"LOADING MODEL: {model_name} ({local_path})")
            print("=" * 70)

            model = SentenceTransformer(local_path, local_files_only=True)
            dimension = model.get_sentence_embedding_dimension()

            # Ensure FK target exists
            ensure_model_registered(cur, model_name, dimension, local_path)
            conn.commit()

            # 3. Pre-encode all queries once for this model
            print(f"Pre-encoding {len(test_cases)} queries for '{model_name}'...")
            encoded_queries = [
                (tc_id, encode_query(model, query_text, model_name), expected_id, lang)
                for tc_id, query_text, expected_id, lang in test_cases
            ]

            # 4. Run both strategies
            for strategy in STRATEGIES:
                print(f"\n---> Running: Model='{model_name}' | Strategy='{strategy}'")

                # Verify embeddings exist for this model + strategy
                cur.execute("""
                    SELECT COUNT(*) FROM chapter_embeddings 
                    WHERE model_id = %s AND strategy = %s;
                """, (model_name, strategy))
                count = cur.fetchone()[0]

                if count == 0:
                    print(f"  [WARN] No embeddings found in 'chapter_embeddings' for {model_name} + {strategy}. Skipping.")
                    continue

                hit_1, hit_3, hit_5 = 0, 0, 0
                reciprocal_ranks = []

                for tc_id, query_vec, expected_id, lang in encoded_queries:
                    vector_str = str(query_vec)

                    query_sql = """
                        SELECT chapter_id, (embedding <=> %s::vector) AS distance
                        FROM chapter_embeddings
                        WHERE model_id = %s AND strategy = %s
                        ORDER BY distance ASC
                        LIMIT 5;
                    """
                    cur.execute(query_sql, (vector_str, model_name, strategy))
                    results = [row[0] for row in cur.fetchall()]

                    if expected_id in results:
                        rank = results.index(expected_id) + 1
                        reciprocal_ranks.append(1.0 / rank)
                        if rank == 1: hit_1 += 1
                        if rank <= 3: hit_3 += 1
                        if rank <= 5: hit_5 += 1
                    else:
                        reciprocal_ranks.append(0.0)

                total = len(test_cases)
                r1 = round((hit_1 / total) * 100, 2)
                r3 = round((hit_3 / total) * 100, 2)
                r5 = round((hit_5 / total) * 100, 2)
                mrr = round(float(np.mean(reciprocal_ranks)), 4)

                print(f"  Top-1: {r1:6.2f}% | Top-3: {r3:6.2f}% | Top-5: {r5:6.2f}% | MRR: {mrr:.4f}")

                # Save metrics into eval_runs
                cur.execute("""
                    INSERT INTO eval_runs (model_id, strategy, top_1_accuracy, top_3_accuracy, top_5_accuracy, mrr)
                    VALUES (%s, %s, %s, %s, %s, %s);
                """, (model_name, strategy, r1, r3, r5, mrr))
                conn.commit()

                scoreboard.append({
                    "model": model_name,
                    "strategy": strategy,
                    "top_1": r1,
                    "top_3": r3,
                    "top_5": r5,
                    "mrr": mrr
                })

        # 5. Print final comparative summary table
        if scoreboard:
            # Sort by MRR descending, then Top-1 descending
            scoreboard.sort(key=lambda x: (x["mrr"], x["top_1"]), reverse=True)

            print("\n" + "=" * 78)
            print(f"{'FINAL BENCHMARK SCOREBOARD':^78}")
            print("=" * 78)
            print(f"{'Model':<18} | {'Strategy':<22} | {'Top-1 (%)':<10} | {'Top-3 (%)':<10} | {'MRR':<8}")
            print("-" * 78)
            for row in scoreboard:
                print(
                    f"{row['model']:<18} | "
                    f"{row['strategy']:<22} | "
                    f"{row['top_1']:<10.2f} | "
                    f"{row['top_3']:<10.2f} | "
                    f"{row['mrr']:<8.4f}"
                )
            print("=" * 78)
            print("All runs successfully saved to database table 'eval_runs'.\n")

    except Exception:
        conn.rollback()
        raise
    finally:
        cur.close()
        conn.close()

if __name__ == "__main__":
    main()