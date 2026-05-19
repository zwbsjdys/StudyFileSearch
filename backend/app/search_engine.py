def get_snippet(content: str, keyword: str, snippet_length: int = 160) -> str:
    """
    截取关键词附近的一小段内容，作为搜索结果摘要。
    """
    lower_content = content.lower()
    lower_keyword = keyword.lower()

    index = lower_content.find(lower_keyword)

    if index == -1:
        return content[:snippet_length].replace("\n", " ").strip() + "..."

    start = max(index - snippet_length // 2, 0)
    end = min(index + len(keyword) + snippet_length // 2, len(content))

    snippet = content[start:end]

    return snippet.replace("\n", " ").strip()


def search_files(files: list[dict], keyword: str) -> list[dict]:
    """
    在文件内容中搜索关键词。
    """
    keyword = keyword.strip()

    if not keyword:
        return []

    results = []

    for file in files:
        content = file.get("content", "")

        if keyword.lower() in content.lower():
            match_count = content.lower().count(keyword.lower())
            snippet = get_snippet(content, keyword)

            results.append({
                "file_name": file["file_name"],
                "file_path": file["file_path"],
                "file_type": file["file_type"],
                "match_count": match_count,
                "snippet": snippet,
            })

    results.sort(key=lambda item: item["match_count"], reverse=True)

    return results