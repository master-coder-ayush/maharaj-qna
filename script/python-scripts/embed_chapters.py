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

def get_db_connection(database_url):
    if not database_url:
        raise ValueError(
            "Database URL is missing."
        )

    return psycopg2.connect(database_url)


def get_database_connections():
    local_url = os.getenv("DATABASE_URL_LOCAL")
    production_url = os.getenv("DATABASE_URL_PRODUCTION")

    if not local_url:
        raise ValueError(
            "DATABASE_URL_LOCAL is not configured."
        )

    if not production_url:
        raise ValueError(
            "DATABASE_URL_PRODUCTION is not configured."
        )

    return {
        "LOCAL": get_db_connection(local_url),
        "PRODUCTION": get_db_connection(production_url),
    }


# ============================================================
# Encode Text
# ============================================================

def encode_text(model, text, model_name):
    """
    Generate normalized embedding using the locally
    loaded model.

    The embedding is generated ONCE and then inserted
    into both databases.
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
# Check Existing Embedding
# ============================================================

def embedding_exists(
    cur,
    chapter_id,
    model_name,
    strategy
):
    cur.execute(
        """
        SELECT 1
        FROM chapter_embeddings
        WHERE chapter_id = %s
          AND model_id = %s
          AND strategy = %s
        LIMIT 1;
        """,
        (
            chapter_id,
            model_name,
            strategy
        )
    )

    return cur.fetchone() is not None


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
            f"Local model not found:\n"
            f"{local_path}\n\n"
            f"Download the model first."
        )

    print("=" * 60)
    print("Loading LOCAL model")
    print(f"Model name : {model_name}")
    print(f"Path       : {local_path}")
    print("=" * 60)

    # --------------------------------------------------------
    # Load model ONCE
    # --------------------------------------------------------

    model = SentenceTransformer(
        local_path,
        local_files_only=True
    )

    dimension = model.get_sentence_embedding_dimension()

    if dimension is None:
        raise ValueError(
            "Could not determine embedding dimension."
        )

    print(f"Embedding dimension: {dimension}")
    print()

    # --------------------------------------------------------
    # Connect to BOTH databases
    # --------------------------------------------------------

    connections = get_database_connections()

    cursors = {
        name: conn.cursor()
        for name, conn in connections.items()
    }

    try:

        # ----------------------------------------------------
        # Register / validate model in BOTH databases
        # ----------------------------------------------------

        for database_name, cur in cursors.items():

            print(
                f"[{database_name}] "
                f"Registering model..."
            )

            register_model(
                cur,
                model_name,
                local_path,
                dimension
            )

            connections[database_name].commit()

        # ----------------------------------------------------
        # Fetch chapters from LOCAL
        #
        # Local is used as the source for chapters.
        # ----------------------------------------------------

        local_cur = cursors["LOCAL"]

        local_cur.execute(
            """
            SELECT
                id,
                question_title,
                answer_transcript
            FROM chapters
            ORDER BY id;
            """
        )

        chapters = local_cur.fetchall()

        print(
            f"Found {len(chapters)} chapters in LOCAL database"
        )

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
            # QUESTION ONLY
            # =================================================

            existing_local = embedding_exists(
                cursors["LOCAL"],
                chapter_id,
                model_name,
                "question_only"
            )

            existing_production = embedding_exists(
                cursors["PRODUCTION"],
                chapter_id,
                model_name,
                "question_only"
            )

            if not existing_local or not existing_production:

                # Generate ONLY ONCE
                vec_question = encode_text(
                    model,
                    title,
                    model_name
                )

                if len(vec_question) != dimension:
                    raise ValueError(
                        f"Dimension error for chapter "
                        f"{chapter_id} question_only: "
                        f"expected {dimension}, "
                        f"got {len(vec_question)}"
                    )

                # Insert into LOCAL if missing
                if not existing_local:

                    insert_embedding(
                        cursors["LOCAL"],
                        chapter_id,
                        model_name,
                        "question_only",
                        vec_question
                    )

                    print(
                        "  -> question_only inserted LOCAL"
                    )

                else:
                    print(
                        "  -> question_only already exists LOCAL"
                    )

                # Insert SAME VECTOR into PRODUCTION
                if not existing_production:

                    insert_embedding(
                        cursors["PRODUCTION"],
                        chapter_id,
                        model_name,
                        "question_only",
                        vec_question
                    )

                    print(
                        "  -> question_only inserted PRODUCTION"
                    )

                else:
                    print(
                        "  -> question_only already exists PRODUCTION"
                    )

            else:

                print(
                    "  -> question_only already exists "
                    "LOCAL + PRODUCTION, skipping"
                )

            # =================================================
            # QUESTION + ANSWER
            # =================================================

            existing_local = embedding_exists(
                cursors["LOCAL"],
                chapter_id,
                model_name,
                "question_and_answer"
            )

            existing_production = embedding_exists(
                cursors["PRODUCTION"],
                chapter_id,
                model_name,
                "question_and_answer"
            )

            if not existing_local or not existing_production:

                text_qa = (
                    f"Question: {title}\n"
                    f"Answer: {transcript[:2000]}"
                )

                # Generate ONLY ONCE
                vec_qa = encode_text(
                    model,
                    text_qa,
                    model_name
                )

                if len(vec_qa) != dimension:
                    raise ValueError(
                        f"Dimension error for chapter "
                        f"{chapter_id} question_and_answer: "
                        f"expected {dimension}, "
                        f"got {len(vec_qa)}"
                    )

                # LOCAL
                if not existing_local:

                    insert_embedding(
                        cursors["LOCAL"],
                        chapter_id,
                        model_name,
                        "question_and_answer",
                        vec_qa
                    )

                    print(
                        "  -> question_and_answer "
                        "inserted LOCAL"
                    )

                else:

                    print(
                        "  -> question_and_answer "
                        "already exists LOCAL"
                    )

                # PRODUCTION
                if not existing_production:

                    insert_embedding(
                        cursors["PRODUCTION"],
                        chapter_id,
                        model_name,
                        "question_and_answer",
                        vec_qa
                    )

                    print(
                        "  -> question_and_answer "
                        "inserted PRODUCTION"
                    )

                else:

                    print(
                        "  -> question_and_answer "
                        "already exists PRODUCTION"
                    )

            else:

                print(
                    "  -> question_and_answer already exists "
                    "LOCAL + PRODUCTION, skipping"
                )

            # ------------------------------------------------
            # Commit every 50 chapters
            # ------------------------------------------------

            if index % 50 == 0:

                for conn in connections.values():
                    conn.commit()

                print(
                    "  -> committed LOCAL + PRODUCTION"
                )

        # ----------------------------------------------------
        # Final commit
        # ----------------------------------------------------

        for conn in connections.values():
            conn.commit()

    except Exception:

        for conn in connections.values():
            conn.rollback()

        raise

    finally:

        for cur in cursors.values():
            cur.close()

        for conn in connections.values():
            conn.close()

    print()
    print("=" * 60)
    print("Finished successfully")
    print(f"Model     : {model_name}")
    print(f"Local path: {local_path}")
    print(f"Dimension : {dimension}")
    print("Databases : LOCAL + PRODUCTION")
    print("=" * 60)


# ============================================================
# CLI
# ============================================================

if __name__ == "__main__":

    parser = argparse.ArgumentParser(
        description=(
            "Generate chapter embeddings using a local model "
            "and store them in both local and production DBs."
        )
    )

    parser.add_argument(
        "--model",
        required=True,
        choices=MODELS.keys(),
        help="Local embedding model to use"
    )

    args = parser.parse_args()

    main(args.model)