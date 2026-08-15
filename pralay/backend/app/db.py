from psycopg_pool import ConnectionPool
from app.config import settings

pool = ConnectionPool(conninfo=settings.database_url, min_size=1, max_size=10, open=False)

def fetch_one(sql: str, params: tuple | None = None):
    with pool.connection() as conn, conn.cursor() as cur:
        cur.execute(sql, params)
        return cur.fetchone()

def fetch_all(sql: str, params: tuple | None = None):
    with pool.connection() as conn, conn.cursor() as cur:
        cur.execute(sql, params)
        return cur.fetchall()