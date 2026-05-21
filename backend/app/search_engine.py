def split_keywords(keyword: str) -> list[str]:
    """
    把用户输入的搜索内容拆成多个关键词。
    """
    return [word.strip() for word in keyword.split() if word.strip()]


def get_snippet(content: str, keywords: list[str], snippet_length: int = 180) -> str:
    """
    根据第一个命中的关键词截取附近文本片段。
    """
    lower_content = content.lower()

    first_index = -1
    matched_keyword = ""

    for keyword in keywords:
        index = lower_content.find(keyword.lower())
        if index != -1:
            first_index = index
            matched_keyword = keyword
            break

    if first_index == -1:
        return content[:snippet_length].replace("\n", " ").strip() + "..."

    start = max(first_index - snippet_length // 2, 0)
    end = min(first_index + len(matched_keyword) + snippet_length // 2, len(content))

    snippet = content[start:end]

    return snippet.replace("\n", " ").strip()


def calculate_score(content: str, keywords: list[str]) -> tuple[int, dict]:
    """
    根据关键词命中情况计算得分。

    评分规则：
    1. 每个关键词命中一次，加 1 分
    2. 每多命中一个不同关键词，额外加 5 分
    """
    lower_content = content.lower()

    total_match_count = 0
    matched_keywords = {}

    for keyword in keywords:
        lower_keyword = keyword.lower()
        count = lower_content.count(lower_keyword)

        if count > 0:
            matched_keywords[keyword] = count
            total_match_count += count

    score = total_match_count + len(matched_keywords) * 5

    return score, matched_keywords


def search_chunks(chunks: list[dict], keyword: str) -> list[dict]:
    """
    在 chunk 列表中搜索关键词，返回最相关的文本片段。
    """
    keyword = keyword.strip()

    if not keyword:
        return []

    keywords = split_keywords(keyword)

    if not keywords:
        return []

    results = []

    for chunk in chunks:
        content = chunk.get("content", "")

        score, matched_keywords = calculate_score(content, keywords)

        if score > 0:
            snippet = get_snippet(content, keywords)

            results.append({
                "file_name": chunk["file_name"],
                "file_path": chunk["file_path"],
                "file_type": chunk["file_type"],
                "chunk_index": chunk["chunk_index"],
                "start_pos": chunk["start_pos"],
                "end_pos": chunk["end_pos"],
                "score": score,
                "matched_keywords": matched_keywords,
                "snippet": snippet,
            })

    results.sort(key=lambda item: item["score"], reverse=True)

    return results


def search_files(files: list[dict], keyword: str) -> list[dict]:
    """
    保留旧函数，避免之前代码直接报错。

    现在真正推荐使用 search_chunks。
    """
    from app.chunker import build_file_chunks

    chunks = build_file_chunks(files)
    return search_chunks(chunks, keyword)