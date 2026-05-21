def split_text_into_chunks(
    text: str,
    chunk_size: int = 500,
    overlap: int = 80
) -> list[dict]:
    """
    把长文本拆成多个 chunk。

    参数说明：
    text: 原始文本
    chunk_size: 每个 chunk 的最大长度
    overlap: 相邻 chunk 之间保留的重叠长度

    为什么要 overlap：
    如果一个重要句子刚好被切开，重叠部分可以减少信息丢失。
    """
    if not text:
        return []

    chunks = []
    start = 0
    chunk_index = 1
    text_length = len(text)

    while start < text_length:
        end = min(start + chunk_size, text_length)
        chunk_text = text[start:end].strip()

        if chunk_text:
            chunks.append({
                "chunk_index": chunk_index,
                "content": chunk_text,
                "start_pos": start,
                "end_pos": end,
            })
            chunk_index += 1

        if end >= text_length:
            break

        start = end - overlap

    return chunks


def build_file_chunks(files: list[dict]) -> list[dict]:
    """
    把多个文件拆成 chunk 列表。

    输入：
    [
        {
            "file_name": "...",
            "file_path": "...",
            "file_type": "...",
            "content": "..."
        }
    ]

    输出：
    [
        {
            "file_name": "...",
            "file_path": "...",
            "file_type": "...",
            "chunk_index": 1,
            "content": "...",
            "start_pos": 0,
            "end_pos": 500
        }
    ]
    """
    all_chunks = []

    for file in files:
        chunks = split_text_into_chunks(file.get("content", ""))

        for chunk in chunks:
            all_chunks.append({
                "file_name": file["file_name"],
                "file_path": file["file_path"],
                "file_type": file["file_type"],
                "chunk_index": chunk["chunk_index"],
                "content": chunk["content"],
                "start_pos": chunk["start_pos"],
                "end_pos": chunk["end_pos"],
            })

    return all_chunks