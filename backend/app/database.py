import sqlite3
from pathlib import Path


DATABASE_PATH = Path("data/study_file_search.db")


def get_connection():
    """
    获取 SQLite 数据库连接。
    """
    DATABASE_PATH.parent.mkdir(parents=True, exist_ok=True)
    connection = sqlite3.connect(DATABASE_PATH)
    connection.row_factory = sqlite3.Row
    return connection


def init_database():
    """
    初始化数据库表。
    """
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS files (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            file_name TEXT NOT NULL,
            file_path TEXT NOT NULL UNIQUE,
            file_type TEXT NOT NULL,
            content_length INTEGER NOT NULL
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS chunks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            file_id INTEGER NOT NULL,
            chunk_index INTEGER NOT NULL,
            content TEXT NOT NULL,
            start_pos INTEGER NOT NULL,
            end_pos INTEGER NOT NULL,
            FOREIGN KEY (file_id) REFERENCES files(id)
        )
    """)

    connection.commit()
    connection.close()


def clear_database():
    """
    清空文件表和 chunk 表。
    """
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("DELETE FROM chunks")
    cursor.execute("DELETE FROM files")

    connection.commit()
    connection.close()


def insert_file(file: dict) -> int:
    """
    插入文件信息，并返回 file_id。
    """
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute(
        """
        INSERT INTO files (file_name, file_path, file_type, content_length)
        VALUES (?, ?, ?, ?)
        """,
        (
            file["file_name"],
            file["file_path"],
            file["file_type"],
            len(file.get("content", ""))
        )
    )

    file_id = cursor.lastrowid

    connection.commit()
    connection.close()

    return file_id


def insert_chunks(file_id: int, chunks: list[dict]):
    """
    插入某个文件对应的 chunks。
    """
    connection = get_connection()
    cursor = connection.cursor()

    for chunk in chunks:
        cursor.execute(
            """
            INSERT INTO chunks (file_id, chunk_index, content, start_pos, end_pos)
            VALUES (?, ?, ?, ?, ?)
            """,
            (
                file_id,
                chunk["chunk_index"],
                chunk["content"],
                chunk["start_pos"],
                chunk["end_pos"],
            )
        )

    connection.commit()
    connection.close()


def get_all_files() -> list[dict]:
    """
    从数据库读取所有文件信息。
    """
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        SELECT id, file_name, file_path, file_type, content_length
        FROM files
        ORDER BY id DESC
    """)

    rows = cursor.fetchall()
    connection.close()

    return [dict(row) for row in rows]


def get_all_chunks() -> list[dict]:
    """
    从数据库读取所有 chunks，并附带文件信息。
    """
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        SELECT
            chunks.id,
            chunks.chunk_index,
            chunks.content,
            chunks.start_pos,
            chunks.end_pos,
            files.file_name,
            files.file_path,
            files.file_type
        FROM chunks
        JOIN files ON chunks.file_id = files.id
        ORDER BY chunks.id ASC
    """)

    rows = cursor.fetchall()
    connection.close()

    return [dict(row) for row in rows]