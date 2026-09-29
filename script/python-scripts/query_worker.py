import os
import time
import psycopg2
from dotenv import load_dotenv
from sentence_transformers import SentenceTransformer

load_dotenv()

# ============================================================
# Configuration
# ============================================================

MODEL_NAME = "bhasha-embed"
MODEL_PATH = "./models/bhasha-embed"
STRATEGY = "question_only"

POLL_INTERVAL = 0.25  # seconds
RESULT_LIMIT = 5


# ============================================================
# Database
# ============================================================

def get_db_connection():
    print("Connecting to database...")
    return psycopg2.connect(
        os.getenv(
            "DATABASE_URL",
            "postgresql://user:password@localhost:5432/maharaj_db"
        )
    )


# ============================================================
# Embedding
# ============================================================

def encode_query(model, text: str):
    embedding = model.encode(
        text,
        normalize_embeddings=True
    )

    return embedding.tolist()


# ============================================================
# Get next queue item
# ============================================================

def get_next_queue_item(conn):
    """
    Atomically claim one pending queue item.

    FOR UPDATE SKIP LOCKED allows multiple workers
    to run safely at the same time.
    """

    cur = conn.cursor()

    try:
        cur.execute(
            """
            SELECT id, query
            FROM query_queue
            WHERE status = 'pending'
            ORDER BY created_at ASC
            FOR UPDATE SKIP LOCKED
            LIMIT 1;
            """
        )

        row = cur.fetchone()

        if not row:
            conn.rollback()
            return None

        queue_id, query = row

        cur.execute(
            """
            UPDATE query_queue
            SET
                status = 'processing',
                updated_at = NOW()
            WHERE id = %s;
            """,
            (queue_id,)
        )

        conn.commit()

        return queue_id, query

    except Exception:
        conn.rollback()
        raise

    finally:
        cur.close()


# ============================================================
# Process query
# ============================================================

def process_query(conn, model, queue_id, query):
    cur = conn.cursor()

    try:
        print(f"[{queue_id}] Processing: {query}")

        # ----------------------------------------------------
        # 1. Generate embedding
        # ----------------------------------------------------

        embedding = encode_query(model, query)

        if len(embedding) != 768:
            raise ValueError(
                f"Expected 768-dimensional embedding, "
                f"got {len(embedding)}"
            )

        vector_string = str(embedding)

        # ----------------------------------------------------
        # 2. Search chapter embeddings
        # ----------------------------------------------------

        cur.execute(
            """
            SELECT
                c.id AS chapter_id,
                c.question_title,
                c.start_time_seconds,
                c.timestamp_display,

                v.youtube_id,
                v.title AS video_title,

                1 - (ce.embedding <=> %s::vector) AS similarity

            FROM chapter_embeddings ce

            INNER JOIN chapters c
                ON c.id = ce.chapter_id

            INNER JOIN videos v
                ON v.id = c.video_id

            WHERE
                ce.model_id = %s
                AND ce.strategy = %s

            ORDER BY ce.embedding <=> %s::vector

            LIMIT %s;
            """,
            (
                vector_string,
                MODEL_NAME,
                STRATEGY,
                vector_string,
                RESULT_LIMIT,
            )
        )

        results = cur.fetchall()

        # ----------------------------------------------------
        # 3. Save results
        # ----------------------------------------------------

        for row in results:
            (
                chapter_id,
                question_title,
                start_time_seconds,
                timestamp_display,
                youtube_id,
                video_title,
                similarity,
            ) = row

            cur.execute(
                """
                INSERT INTO query_results (
                    queue_id,
                    chapter_id,
                    question,
                    youtube_id,
                    video_title,
                    start_time_seconds,
                    timestamp_display,
                    similarity
                )
                VALUES (
                    %s, %s, %s, %s, %s,
                    %s, %s, %s
                );
                """,
                (
                    queue_id,
                    chapter_id,
                    question_title,
                    youtube_id,
                    video_title,
                    start_time_seconds,
                    timestamp_display or "",
                    similarity,
                )
            )

        # ----------------------------------------------------
        # 4. Mark queue item completed
        # ----------------------------------------------------

        cur.execute(
            """
            UPDATE query_queue
            SET
                status = 'completed',
                updated_at = NOW()
            WHERE id = %s;
            """,
            (queue_id,)
        )

        conn.commit()

        print(
            f"[{queue_id}] Completed. "
            f"Stored {len(results)} results."
        )

    except Exception as error:
        conn.rollback()

        print(
            f"[{queue_id}] Failed: {error}"
        )

        # Mark the queue item as failed
        cur.execute(
            """
            UPDATE query_queue
            SET
                status = 'failed',
                updated_at = NOW()
            WHERE id = %s;
            """,
            (queue_id,)
        )

        conn.commit()

    finally:
        cur.close()


# ============================================================
# Worker loop
# ============================================================

def main():
    print("Loading Bhasha embedding model...")

    if not os.path.isdir(MODEL_PATH):
        raise RuntimeError(
            f"Model directory not found: {MODEL_PATH}"
        )

    model = SentenceTransformer(
        MODEL_PATH,
        local_files_only=True
    )

    dimension = model.get_sentence_embedding_dimension()

    print(
        f"Loaded {MODEL_NAME} "
        f"({dimension} dimensions)"
    )

    if dimension != 768:
        raise RuntimeError(
            f"Expected 768 dimensions, got {dimension}"
        )

    print("Starting query worker...")

    conn = get_db_connection()

    print("Connected to database. Listening for queries...")

    try:
        while True:

            queue_item = get_next_queue_item(conn)

            if queue_item is None:
                time.sleep(POLL_INTERVAL)
                continue

            queue_id, query = queue_item

            process_query(
                conn,
                model,
                queue_id,
                query
            )

    except KeyboardInterrupt:
        print("\nWorker stopped.")

    finally:
        conn.close()


if __name__ == "__main__":
    main()