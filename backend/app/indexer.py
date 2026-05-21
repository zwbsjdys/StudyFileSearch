from app.file_reader import load_files_from_folder
from app.chunker import split_text_into_chunks
from app.database import (
    init_database,
    clear_database,
    insert_file,
    insert_chunks,
    get_all_files,
    get_all_chunks,
)


def rebuild_index(folder_path: str) -> dict:
    """
    重建文件索引。

    过程：
    1. 初始化数据库
    2. 清空旧数据
    3. 读取文件
    4. 拆分 chunk
    5. 存入数据库
    """
    init_database()
    clear_database()

    files = load_files_from_folder(folder_path)

    total_chunks = 0

    for file in files:
        file_id = insert_file(file)

        chunks = split_text_into_chunks(file.get("content", ""))

        insert_chunks(file_id, chunks)

        total_chunks += len(chunks)

    return {
        "message": "索引重建完成",
        "total_files": len(files),
        "total_chunks": total_chunks,
    }


def get_index_status() -> dict:
    """
    查看当前索引状态。
    """
    init_database()

    files = get_all_files()
    chunks = get_all_chunks()

    return {
        "total_files": len(files),
        "total_chunks": len(chunks),
        "files": files,
    }