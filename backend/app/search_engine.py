def split_keywords(keyword: str) -> list[str]:
    """
    把用户输入的搜索内容拆成多个关键词。

    例如：
    "操作系统 进程 调度"
    会拆成：
    ["操作系统", "进程", "调度"]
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


def search_files(files: list[dict], keyword: str) -> list[dict]:
    """
    在文件内容中搜索关键词，支持多个关键词搜索。
    """
    keyword = keyword.strip()

    if not keyword:
        return []

    keywords = split_keywords(keyword)

    if not keywords:
        return []

    results = []

    for file in files:
        content = file.get("content", "")

        score, matched_keywords = calculate_score(content, keywords)

        if score > 0:
            snippet = get_snippet(content, keywords)

            results.append({
                "file_name": file["file_name"],
                "file_path": file["file_path"],
                "file_type": file["file_type"],
                "score": score,
                "matched_keywords": matched_keywords,
                "snippet": snippet,
            })

    results.sort(key=lambda item: item["score"], reverse=True)

    return results