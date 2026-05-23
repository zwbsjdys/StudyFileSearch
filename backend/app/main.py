from pathlib import Path

from fastapi import FastAPI, Query, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.file_reader import load_files_from_folder
from app.chunker import build_file_chunks
from app.search_engine import search_chunks
from app.indexer import rebuild_index, get_index_status
from app.database import init_database, get_all_chunks


app = FastAPI(
    title="StudyFileSearch API",
    description="本地学习资料检索系统后端接口",
    version="0.3.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


DATA_FOLDER = "data/files"
ALLOWED_UPLOAD_EXTENSIONS = {".txt", ".md", ".pdf", ".docx"}


@app.on_event("startup")
def startup_event():
    """
    后端启动时初始化数据库。
    """
    init_database()


@app.get("/")
def read_root():
    return {
        "message": "StudyFileSearch 后端运行成功",
        "version": "0.3.0"
    }


@app.get("/api/files")
def get_files():
    """
    获取当前文件夹中的文件列表。
    这个接口仍然直接扫描 data/files，不查数据库。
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
    直接从文件夹读取并分块。
    用于调试 chunk 逻辑。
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


@app.post("/api/index")
def build_index():
    """
    重建数据库索引。
    """
    return rebuild_index(DATA_FOLDER)


@app.get("/api/index/status")
def index_status():
    """
    查看当前数据库索引状态。
    """
    return get_index_status()


@app.post("/api/upload")
async def upload_file(file: UploadFile = File(...)):
    """
    上传学习资料文件到 data/files 文件夹。
    """
    upload_folder = Path(DATA_FOLDER)
    upload_folder.mkdir(parents=True, exist_ok=True)

    file_suffix = Path(file.filename).suffix.lower()

    if file_suffix not in ALLOWED_UPLOAD_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail="不支持的文件类型。仅支持 txt、md、pdf、docx 文件。"
        )

    save_path = upload_folder / file.filename

    try:
        content = await file.read()

        with open(save_path, "wb") as f:
            f.write(content)

        return {
            "message": "文件上传成功",
            "file_name": file.filename,
            "file_path": str(save_path),
            "file_type": file_suffix,
            "file_size": len(content),
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"文件上传失败：{e}"
        )
    

@app.delete("/api/files/{file_name}")
def delete_file(file_name: str):
    """
    删除 data/files 文件夹中的指定学习资料文件。
    """
    file_path = Path(DATA_FOLDER) / file_name

    if not file_path.exists():
        raise HTTPException(
            status_code=404,
            detail="文件不存在"
        )

    if not file_path.is_file():
        raise HTTPException(
            status_code=400,
            detail="只能删除文件，不能删除文件夹"
        )

    try:
        file_path.unlink()
        index_result = rebuild_index(DATA_FOLDER)

        return {
            "message": "文件删除成功，索引已自动重建",
            "deleted_file": file_name,
            "index": index_result,
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"文件删除失败：{e}"
        )


@app.get("/api/db/chunks")
def get_database_chunks():
    """
    查看数据库中已经保存的 chunks。
    """
    chunks = get_all_chunks()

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
def search(
    keyword: str = Query(..., description="搜索关键词"),
    file_type: str = Query("all", description="文件类型筛选"),
    limit: int = Query(10, ge=1, le=50, description="返回结果数量限制")
):
    """
    根据关键词搜索数据库中的 chunk，可按文件类型筛选，并限制返回数量。
    """
    chunks = get_all_chunks()

    if file_type != "all":
        chunks = [
            chunk for chunk in chunks
            if chunk.get("file_type") == file_type
        ]

    results = search_chunks(chunks, keyword)
    limited_results = results[:limit]

    return {
        "keyword": keyword,
        "file_type": file_type,
        "limit": limit,
        "total": len(results),
        "returned": len(limited_results),
        "results": limited_results
    }