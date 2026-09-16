import os
import argparse
import psycopg2
from dotenv import load_dotenv
from sentence_transformers import SentenceTransformer

load_dotenv()


# ============================================================
# Local Models
# ============================================================

MODELS = {
    "bge-m3": "./models/bge-m3",
    "bhasha-embed": "./models/bhasha-embed",
    "hinglish-minilm": "./models/hinglish-minilm",
    "multilingual-e5": "./models/multilingual-e5",
}


# ============================================================
# Database
# ============================================================

def get_db_connection():
    return psycopg2.connect(
        os.getenv(
            "DATABASE_URL",
            "postgresql://user:password@localhost:5432/your_db"
        )
    )


# ============================================================
# Encode Text
# ============================================================

def encode_text(model, text, model_name):
    """
    Generate normalized embedding using the locally
    loaded model.

    No embedding dimension is hardcoded.
    """

    if model_name == "multilingual-e5":
        text = f"query: {text}"

    return model.encode(
        text,
        normalize_embeddings=True
    ).tolist()


# ============================================================
# Register / Validate Model
# ============================================================

def register_model(cur, model_name, local_path, dimension):
    """
    Register the model in embedding_models.

    The dimension is automatically detected from
    the locally loaded model.
    """

    cur.execute(
        """
        SELECT dimensions
        FROM embedding_models
        WHERE id = %s;
        """,
        (model_name,)
    )

    existing = cur.fetchone()

    if existing:
        existing_dimension = existing[0]

        if existing_dimension != dimension:
            raise ValueError(
                f"Dimension mismatch for '{model_name}': "
                f"database={existing_dimension}, "
                f"local model={dimension}"
            )

        print(
            f"Model registered: "
            f"{model_name} ({dimension} dimensions)"
        )

    else:
        cur.execute(
            """
            INSERT INTO embedding_models
                (id, dimensions, description)
            VALUES
                (%s, %s, %s);
            """,
            (
                model_name,
                dimension,
                f"Local SentenceTransformer model: {local_path}"
            )
        )

        print(
            f"Registered model: "
            f"{model_name} ({dimension} dimensions)"
        )


# ============================================================
# Insert Embedding
# ============================================================

def insert_embedding(
    cur,
    chapter_id,
    model_name,
    strategy,
    embedding
):
    """
    Insert embedding into the dynamic chapter_embeddings table.
    """

    cur.execute(
        """
        INSERT INTO chapter_embeddings
            (
                chapter_id,
                model_id,
                strategy,
                embedding
            )
        VALUES
            (
                %s,
                %s,
                %s,
                %s::vector
            )
        ON CONFLICT (chapter_id, model_id, strategy)
        DO NOTHING;
        """,
        (
            chapter_id,
            model_name,
            strategy,
            str(embedding)
        )
    )


# ============================================================
# Main
# ============================================================

def main(model_name):

    if model_name not in MODELS:
        print("Unknown model.")
        print("\nAvailable models:")

        for name in MODELS:
            print(f"  {name}")

        return

    local_path = MODELS[model_name]

    # --------------------------------------------------------
    # Check local model exists
    # --------------------------------------------------------

    if not os.path.isdir(local_path):
        raise FileNotFoundError(
            f"Local model not found:\n{local_path}\n\n"
            f"Download the model first using model_download.py"
        )

    print("=" * 60)
    print(f"Loading LOCAL model")
    print(f"Model name : {model_name}")
    print(f"Path       : {local_path}")
    print("=" * 60)

    # --------------------------------------------------------
    # Load model ONLY from local path
    # --------------------------------------------------------

    model = SentenceTransformer(
        local_path,
        local_files_only=True
    )

    # --------------------------------------------------------
    # Automatically detect embedding dimension
    # --------------------------------------------------------

    dimension = model.get_sentence_embedding_dimension()

    if dimension is None:
        raise ValueError(
            "Could not determine embedding dimension."
        )

    print(f"Embedding dimension: {dimension}")
    print()

    # --------------------------------------------------------
    # Database
    # --------------------------------------------------------

    conn = get_db_connection()
    cur = conn.cursor()

    try:

        # ----------------------------------------------------
        # Register / validate model
        # ----------------------------------------------------

        register_model(
            cur,
            model_name,
            local_path,
            dimension
        )

        conn.commit()

        # ----------------------------------------------------
        # Fetch chapters
        # ----------------------------------------------------

        cur.execute(
            """
            SELECT
                id,
                question_title,
                answer_transcript
            FROM chapters
            ORDER BY id;
            """
        )

        chapters = cur.fetchall()

        print(f"Found {len(chapters)} chapters")
        print()

        # ----------------------------------------------------
        # Generate embeddings
        # ----------------------------------------------------

        for index, (
            chapter_id,
            title,
            transcript
        ) in enumerate(chapters, start=1):

            title = title or ""
            transcript = transcript or ""

            print(
                f"[{index}/{len(chapters)}] "
                f"Chapter {chapter_id}: "
                f"{title[:80]}"
            )

            # =================================================
            # 1. QUESTION ONLY
            # =================================================

            vec_question = encode_text(
                model,
                title,
                model_name
            )

            # Verify dimension dynamically
            if len(vec_question) != dimension:
                raise ValueError(
                    f"Dimension error for chapter "
                    f"{chapter_id} question_only: "
                    f"expected {dimension}, "
                    f"got {len(vec_question)}"
                )

            insert_embedding(
                cur,
                chapter_id,
                model_name,
                "question_only",
                vec_question
            )

            # =================================================
            # 2. QUESTION + ANSWER
            # =================================================

            text_qa = (
                f"Question: {title}\n"
                f"Answer: {transcript[:2000]}"
            )

            vec_qa = encode_text(
                model,
                text_qa,
                model_name
            )

            # Verify dimension dynamically
            if len(vec_qa) != dimension:
                raise ValueError(
                    f"Dimension error for chapter "
                    f"{chapter_id} question_and_answer: "
                    f"expected {dimension}, "
                    f"got {len(vec_qa)}"
                )

            insert_embedding(
                cur,
                chapter_id,
                model_name,
                "question_and_answer",
                vec_qa
            )

            # ------------------------------------------------
            # Commit every 50 chapters
            # ------------------------------------------------

            if index % 50 == 0:
                conn.commit()
                print("  -> committed")

        # ----------------------------------------------------
        # Final commit
        # ----------------------------------------------------

        conn.commit()

    except Exception:
        conn.rollback()
        raise

    finally:
        cur.close()
        conn.close()

    print()
    print("=" * 60)
    print("Finished successfully")
    print(f"Model     : {model_name}")
    print(f"Local path: {local_path}")
    print(f"Dimension : {dimension}")
    print("=" * 60)


# ============================================================
# CLI
# ============================================================

if __name__ == "__main__":

    parser = argparse.ArgumentParser(
        description="Generate chapter embeddings using local models"
    )

    parser.add_argument(
        "--model",
        required=True,
        choices=MODELS.keys(),
        help="Local embedding model to use"
    )

    args = parser.parse_args()

    main(args.model)