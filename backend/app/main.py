from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware

from app.file_reader import load_files_from_folder
from app.chunker import build_file_chunks
from app.search_engine import search_chunks


app = FastAPI(
    title="StudyFileSearch API",
    description="本地学习资料检索系统后端接口",
    version="0.2.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


DATA_FOLDER = "data/files"


@app.get("/")
def read_root():
    return {
        "message": "StudyFileSearch 后端运行成功",
        "version": "0.2.0"
    }


@app.get("/api/files")
def get_files():
    """
    获取当前可检索的文件列表。
    """
    files = load_files_from_folder(DATA_FOLDER)

    return {
        "total": len(files),
        "files": [
            {
                "file_name": file["file_name"],
                "file_path": file["file_path"],
                "file_type": file["file_type"],
                "content_length": len(file["content"]),
            }
            for file in files
        ]
    }


@app.get("/api/chunks")
def get_chunks():
    """
    查看当前所有文件被拆成了多少个 chunk。
    """
    files = load_files_from_folder(DATA_FOLDER)
    chunks = build_file_chunks(files)

    return {
        "total": len(chunks),
        "chunks": [
            {
                "file_name": chunk["file_name"],
                "file_type": chunk["file_type"],
                "chunk_index": chunk["chunk_index"],
                "start_pos": chunk["start_pos"],
                "end_pos": chunk["end_pos"],
                "content_preview": chunk["content"][:120].replace("\n", " "),
            }
            for chunk in chunks
        ]
    }


@app.get("/api/search")
def search(keyword: str = Query(..., description="搜索关键词")):
    """
    根据关键词搜索本地学习资料 chunk。
    """
    files = load_files_from_folder(DATA_FOLDER)
    chunks = build_file_chunks(files)
    results = search_chunks(chunks, keyword)

    return {
        "keyword": keyword,
        "total": len(results),
        "results": results
    }