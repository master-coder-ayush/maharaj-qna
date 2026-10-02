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

# How long to wait before reconnecting to PostgreSQL.
# The retry is infinite, so the worker will keep trying forever.
DB_RETRY_INTERVAL = 5


# ============================================================
# Database
# ============================================================

def get_db_connection():
    """
    Create a new database connection.

    NEW:
    This function is now used whenever the current connection
    becomes invalid/dead.
    """

    print("Connecting to database...")

    conn = psycopg2.connect(
        os.getenv(
            "DATABASE_URL",
            "postgresql://user:password@localhost:5432/maharaj_db"
        )
    )

    # Make sure PostgreSQL connections are in a clean state.
    conn.autocommit = False

    print("Connected to database.")

    return conn


def reconnect_database(conn):
    """
    Close the existing connection and reconnect forever.

    This is intentionally an infinite retry loop.

    If PostgreSQL is temporarily unavailable, the worker will
    keep retrying every DB_RETRY_INTERVAL seconds.
    """

    while True:

        # ----------------------------------------------------
        # Close old/dead connection
        # ----------------------------------------------------

        try:
            if conn is not None:
                conn.close()
        except Exception:
            pass

        # ----------------------------------------------------
        # Try to create a new connection
        # ----------------------------------------------------

        try:
            print(
                f"Database connection lost. "
                f"Retrying in {DB_RETRY_INTERVAL} seconds..."
            )

            time.sleep(DB_RETRY_INTERVAL)

            new_conn = get_db_connection()

            print("Database reconnected successfully.")

            return new_conn

        except Exception as error:

            print(
                f"Database reconnect failed: {error}"
            )

            print(
                f"Retrying again in {DB_RETRY_INTERVAL} seconds..."
            )

            time.sleep(DB_RETRY_INTERVAL)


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

    If a database connection error occurs, the exception is
    allowed to bubble up to main(), which will reconnect.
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

        # Do NOT blindly call conn.rollback().
        #
        # If PostgreSQL has already killed the connection,
        # rollback() itself raises:
        #
        # psycopg2.InterfaceError:
        # connection already closed
        #
        # Instead, try rollback safely.
        try:
            conn.rollback()
        except Exception:
            pass

        raise

    finally:

        try:
            cur.close()
        except Exception:
            pass


# ============================================================
# Process query
# ============================================================

def process_query(conn, model, queue_id, query):
    cur = conn.cursor()

    try:

        print(
            f"[{queue_id}] Processing: {query}"
        )

        # ----------------------------------------------------
        # 1. Generate embedding
        # ----------------------------------------------------

        embedding = encode_query(
            model,
            query
        )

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

        return True

    except Exception as error:

        # Rollback safely.
        #
        # If the connection is dead, rollback() may itself fail.
        try:
            conn.rollback()
        except Exception:
            pass

        print(
            f"[{queue_id}] Failed: {error}"
        )

        # ----------------------------------------------------
        # IMPORTANT:
        #
        # Do NOT immediately mark the item as failed here.
        #
        # The exception could be a temporary database
        # connection failure.
        #
        # main() will reconnect and retry the same queue item.
        # ----------------------------------------------------

        raise

    finally:

        try:
            cur.close()
        except Exception:
            pass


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

    # ========================================================
    # Initial database connection.
    # ========================================================

    conn = None

    while conn is None:

        try:

            conn = get_db_connection()

        except Exception as error:

            print(
                f"Initial database connection failed: {error}"
            )

            print(
                f"Retrying in {DB_RETRY_INTERVAL} seconds..."
            )

            time.sleep(DB_RETRY_INTERVAL)

    print(
        "Connected to database. "
        "Listening for queries..."
    )

    # ========================================================
    # Main worker loop
    # ========================================================

    try:

        while True:

            # =================================================
            # Get queue item
            # =================================================

            try:

                queue_item = get_next_queue_item(conn)

            except (
                psycopg2.OperationalError,
                psycopg2.InterfaceError
            ) as error:

                # PostgreSQL connection died.
                #
                # Reconnect forever.
                #
                print(
                    f"\nDatabase connection error: {error}"
                )

                conn = reconnect_database(conn)

                # Continue loop.
                #
                # The queue item was not successfully claimed,
                # so nothing is lost.
                continue

            # =================================================
            # No pending queries
            # =================================================

            if queue_item is None:
                time.sleep(POLL_INTERVAL)
                continue

            queue_id, query = queue_item

            # =================================================
            # Process query
            # =================================================

            try:

                process_query(
                    conn,
                    model,
                    queue_id,
                    query
                )

            except (
                psycopg2.OperationalError,
                psycopg2.InterfaceError
            ) as error:

                # Database died while processing the query.
                #
                # Reconnect and retry the SAME queue item.
                #
                print(
                    f"\nDatabase connection error "
                    f"while processing [{queue_id}]:"
                )

                print(error)

                conn = reconnect_database(conn)

                # ------------------------------------------------
                # IMPORTANT:
                #
                # The queue item was already changed to
                # 'processing'.
                #
                # We need to put it back to 'pending' after
                # reconnecting so it can be processed again.
                # ------------------------------------------------

                try:

                    cur = conn.cursor()

                    cur.execute(
                        """
                        UPDATE query_queue
                        SET
                            status = 'pending',
                            updated_at = NOW()
                        WHERE id = %s
                          AND status = 'processing';
                        """,
                        (queue_id,)
                    )

                    conn.commit()

                    cur.close()

                    print(
                        f"[{queue_id}] Returned to pending "
                        f"after database reconnect."
                    )

                except Exception as reset_error:

                    print(
                        f"Could not reset queue item "
                        f"[{queue_id}]: {reset_error}"
                    )

                    # Reconnect again if necessary.
                    conn = reconnect_database(conn)

                continue

            except Exception as error:

                # =================================================
                # Non-database error
                # =================================================
                #
                # Examples:
                # - invalid data
                # - vector dimension issue
                # - SQL error that isn't a connection failure
                #
                # Mark these as failed.
                # =================================================

                print(
                    f"[{queue_id}] Non-database error: {error}"
                )

                try:

                    cur = conn.cursor()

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

                    cur.close()

                except (
                    psycopg2.OperationalError,
                    psycopg2.InterfaceError
                ):

                    # Even while marking failed, the database
                    # connection may die.
                    #
                    # Reconnect and put the item back to pending
                    # instead of losing it.

                    conn = reconnect_database(conn)

                    try:

                        cur = conn.cursor()

                        cur.execute(
                            """
                            UPDATE query_queue
                            SET
                                status = 'pending',
                                updated_at = NOW()
                            WHERE id = %s;
                            """,
                            (queue_id,)
                        )

                        conn.commit()

                        cur.close()

                    except Exception:

                        try:
                            conn.rollback()
                        except Exception:
                            pass

                continue

    except KeyboardInterrupt:

        print("\nWorker stopped.")

    finally:

        # Close connection safely.
        try:
            if conn is not None:
                conn.close()
        except Exception:
            pass


if __name__ == "__main__":
    main()