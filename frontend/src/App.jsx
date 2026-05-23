import { useEffect, useState } from "react";
import "./App.css";

const API_BASE_URL = "http://127.0.0.1:8000";

function App() {
  const [keyword, setKeyword] = useState("");
  const [fileType, setFileType] = useState("all");
  const [resultLimit, setResultLimit] = useState(10);
  const [results, setResults] = useState([]);
  const [total, setTotal] = useState(0);
  const [searchedKeyword, setSearchedKeyword] = useState("");
  const [loading, setLoading] = useState(false);
  const [indexing, setIndexing] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [indexMessage, setIndexMessage] = useState("");
  const [indexStatus, setIndexStatus] = useState(null);
  const [statusLoading, setStatusLoading] = useState(false);
  const [searchHistory, setSearchHistory] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState("");

  useEffect(() => {
    const savedHistory = localStorage.getItem("study_file_search_history");

    if (savedHistory) {
      setSearchHistory(JSON.parse(savedHistory));
    }

    fetchIndexStatus();
  }, []);

  const saveSearchHistory = (newKeyword) => {
    const trimmedKeyword = newKeyword.trim();

    if (!trimmedKeyword) {
      return;
    }

    const newHistory = [
      trimmedKeyword,
      ...searchHistory.filter((item) => item !== trimmedKeyword),
    ].slice(0, 8);

    setSearchHistory(newHistory);
    localStorage.setItem(
      "study_file_search_history",
      JSON.stringify(newHistory)
    );
  };

  const handleSearch = async () => {
    const trimmedKeyword = keyword.trim();

    if (!trimmedKeyword) {
      setErrorMessage("请输入搜索关键词");
      setResults([]);
      setTotal(0);
      return;
    }

    setLoading(true);
    setErrorMessage("");
    setResults([]);
    setTotal(0);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/search?keyword=${encodeURIComponent(
          trimmedKeyword
        )}&file_type=${encodeURIComponent(fileType)}&limit=${resultLimit}`
      );

      if (!response.ok) {
        throw new Error("搜索请求失败");
      }

      const data = await response.json();

      setResults(data.results || []);
      setTotal(data.total || 0);
      setSearchedKeyword(data.keyword || trimmedKeyword);
      saveSearchHistory(trimmedKeyword);
    } catch (error) {
      console.error(error);
      setErrorMessage("无法连接后端服务，请确认 FastAPI 后端正在运行。");
    } finally {
      setLoading(false);
    }
  };

  const fetchIndexStatus = async () => {
    setStatusLoading(true);
    setErrorMessage("");

    try {
      const response = await fetch(`${API_BASE_URL}/api/index/status`);

      if (!response.ok) {
        throw new Error("获取索引状态失败");
      }

      const data = await response.json();
      setIndexStatus(data);
    } catch (error) {
      console.error(error);
      setErrorMessage("获取索引状态失败，请确认 FastAPI 后端正在运行。");
    } finally {
      setStatusLoading(false);
    }
  };

  const handleRebuildIndex = async () => {
    setIndexing(true);
    setErrorMessage("");
    setIndexMessage("");

    try {
      const response = await fetch(`${API_BASE_URL}/api/index`, {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("重建索引失败");
      }

      const data = await response.json();

      setIndexMessage(
        `${data.message}：共处理 ${data.total_files} 个文件，生成 ${data.total_chunks} 个文本片段。`
      );

      await fetchIndexStatus();
    } catch (error) {
      console.error(error);
      setErrorMessage("重建索引失败，请确认 FastAPI 后端正在运行。");
    } finally {
      setIndexing(false);
    }
  };

  const handleUploadFile = async () => {
    if (!selectedFile) {
      setErrorMessage("请先选择要上传的文件");
      return;
    }

    setUploading(true);
    setErrorMessage("");
    setUploadMessage("");

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      const response = await fetch(`${API_BASE_URL}/api/upload`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "文件上传失败");
      }

      const data = await response.json();

      setUploadMessage(
        `${data.message}：${data.file_name}，大小 ${data.file_size} 字节。正在自动重建索引...`
      );

      setSelectedFile(null);

      const indexResponse = await fetch(`${API_BASE_URL}/api/index`, {
        method: "POST",
      });

      if (!indexResponse.ok) {
        throw new Error("文件上传成功，但自动重建索引失败");
      }

      const indexData = await indexResponse.json();

      setUploadMessage(
        `${data.file_name} 上传成功，索引已自动重建：共处理 ${indexData.total_files} 个文件，生成 ${indexData.total_chunks} 个文本片段。`
      );

      await fetchIndexStatus();
    } catch (error) {
      console.error(error);
      setErrorMessage(error.message || "文件上传失败，请确认后端服务正在运行。");
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteFile = async (fileName) => {
    const confirmed = window.confirm(`确定要删除文件「${fileName}」吗？`);

    if (!confirmed) {
      return;
    }

    setErrorMessage("");
    setIndexMessage("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/files/${encodeURIComponent(fileName)}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "文件删除失败");
      }

      const data = await response.json();

      setIndexMessage(
        `${data.message}：已删除 ${data.deleted_file}。当前共 ${data.index.total_files} 个文件，${data.index.total_chunks} 个文本片段。`
      );

      await fetchIndexStatus();

      if (searchedKeyword) {
        setResults([]);
        setTotal(0);
        setSearchedKeyword("");
      }
    } catch (error) {
      console.error(error);
      setErrorMessage(error.message || "文件删除失败，请确认后端服务正在运行。");
    }
  };

  const handleHistorySearch = async (historyKeyword) => {
    setKeyword(historyKeyword);
    setLoading(true);
    setErrorMessage("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/search?keyword=${encodeURIComponent(
          historyKeyword
        )}&file_type=${encodeURIComponent(fileType)}&limit=${resultLimit}`
      );

      if (!response.ok) {
        throw new Error("搜索请求失败");
      }

      const data = await response.json();

      setResults(data.results || []);
      setTotal(data.total || 0);
      setSearchedKeyword(data.keyword || historyKeyword);
      saveSearchHistory(historyKeyword);
    } catch (error) {
      console.error(error);
      setErrorMessage("搜索请求失败，请确认后端服务正在运行。");
    } finally {
      setLoading(false);
    }
  };

  const clearSearchHistory = () => {
    setSearchHistory([]);
    localStorage.removeItem("study_file_search_history");
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter") {
      handleSearch();
    }
  };

  const renderMatchedKeywords = (matchedKeywords) => {
    if (!matchedKeywords || Object.keys(matchedKeywords).length === 0) {
      return "无";
    }

    return Object.entries(matchedKeywords)
      .map(([word, count]) => `${word}：${count} 次`)
      .join("，");
  };

  const groupResultsByFile = (searchResults) => {
    const groupedMap = new Map();

    searchResults.forEach((result) => {
      const fileKey = result.file_path;

      if (!groupedMap.has(fileKey)) {
        groupedMap.set(fileKey, {
          file_name: result.file_name,
          file_path: result.file_path,
          file_type: result.file_type,
          max_score: result.score,
          chunks: [],
        });
      }

      const fileGroup = groupedMap.get(fileKey);

      fileGroup.max_score = Math.max(fileGroup.max_score, result.score);
      fileGroup.chunks.push(result);
    });

    return Array.from(groupedMap.values()).sort(
      (a, b) => b.max_score - a.max_score
    );
  };

  const highlightSnippet = (text, matchedKeywords) => {
    if (!text || !matchedKeywords || Object.keys(matchedKeywords).length === 0) {
      return text;
    }

    const keywords = Object.keys(matchedKeywords).filter(Boolean);

    if (keywords.length === 0) {
      return text;
    }

    const escapedKeywords = keywords.map((word) =>
      word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    );

    const regex = new RegExp(`(${escapedKeywords.join("|")})`, "gi");
    const parts = text.split(regex);

    return parts.map((part, index) => {
      const isMatched = keywords.some(
        (word) => word.toLowerCase() === part.toLowerCase()
      );

      if (isMatched) {
        return (
          <mark className="highlight-keyword" key={index}>
            {part}
          </mark>
        );
      }

      return part;
    });
  };

  const generateMarkdownContent = () => {
    const groupedResults = groupResultsByFile(results);
    const now = new Date().toLocaleString();

    let markdown = `# StudyFileSearch 搜索结果\n\n`;
    markdown += `生成时间：${now}\n\n`;
    markdown += `搜索关键词：${searchedKeyword}\n\n`;
    markdown += `文件类型：${fileType === "all" ? "全部" : fileType}\n\n`;
    markdown += `结果数量：共 ${total} 个相关片段，当前导出 ${results.length} 个片段\n\n`;
    markdown += `---\n\n`;

    groupedResults.forEach((fileGroup, fileIndex) => {
      markdown += `## ${fileIndex + 1}. ${fileGroup.file_name}\n\n`;
      markdown += `文件路径：${fileGroup.file_path}\n\n`;
      markdown += `文件类型：${fileGroup.file_type}\n\n`;
      markdown += `相关片段数：${fileGroup.chunks.length}\n\n`;
      markdown += `最高分：${fileGroup.max_score}\n\n`;

      fileGroup.chunks.forEach((chunk) => {
        markdown += `### Chunk ${chunk.chunk_index}\n\n`;
        markdown += `Score：${chunk.score}\n\n`;
        markdown += `起止位置：${chunk.start_pos} - ${chunk.end_pos}\n\n`;
        markdown += `命中关键词：\n\n`;

        Object.entries(chunk.matched_keywords || {}).forEach(
          ([word, count]) => {
            markdown += `- ${word}：${count} 次\n`;
          }
        );

        markdown += `\n命中文本片段：\n\n`;
        markdown += `> ${chunk.snippet}\n\n`;
      });

      markdown += `---\n\n`;
    });

    return markdown;
  };

  const handleExportMarkdown = () => {
    if (!results.length) {
      setErrorMessage("当前没有可导出的搜索结果");
      return;
    }

    const markdown = generateMarkdownContent();
    const blob = new Blob([markdown], {
      type: "text/markdown;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const safeKeyword = searchedKeyword.replace(/[\\/:*?"<>|]/g, "_");
    const fileName = `StudyFileSearch_${safeKeyword || "search_results"}.md`;

    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    link.click();

    URL.revokeObjectURL(url);
  };

  const groupedResults = groupResultsByFile(results);

  return (
    <div className="page">
      <header className="header">
        <h1>StudyFileSearch</h1>
        <p>本地学习资料检索系统</p>
      </header>

      <main className="main-card">
        <section className="index-section">
          <div>
            <h2>资料索引</h2>
            <p>新增或修改学习资料后，请先重建索引，再进行搜索。</p>
          </div>

          <button
            className="index-button"
            onClick={handleRebuildIndex}
            disabled={indexing}
          >
            {indexing ? "重建中..." : "重建索引"}
          </button>
        </section>

        {indexMessage && <p className="index-message">{indexMessage}</p>}

        {indexStatus && indexStatus.total_files === 0 && (
          <p className="empty-index-warning">
            当前资料库还没有索引文件。请先将 txt、md、pdf 或 docx 文件放入
            backend/data/files，或通过页面上传文件。
          </p>
        )}

        <section className="upload-section">
          <div>
            <h2>上传学习资料</h2>
            <p>支持 txt、md、pdf、docx 文件。上传后系统会自动重建索引。</p>
          </div>

          <div className="upload-actions">
            <input
              className="upload-input"
              type="file"
              accept=".txt,.md,.pdf,.docx"
              onChange={(event) => setSelectedFile(event.target.files[0])}
            />

            <button
              className="upload-button"
              onClick={handleUploadFile}
              disabled={uploading}
            >
              {uploading ? "上传中..." : "上传文件"}
            </button>
          </div>
        </section>

        {uploadMessage && <p className="upload-message">{uploadMessage}</p>}

        <section className="status-section">
          <div className="status-header">
            <div>
              <h2>当前资料库</h2>
              <p>查看当前数据库中已经建立索引的文件和文本片段数量。</p>
            </div>

            <button
              className="status-button"
              onClick={fetchIndexStatus}
              disabled={statusLoading}
            >
              {statusLoading ? "刷新中..." : "刷新状态"}
            </button>
          </div>

          {indexStatus ? (
            <div className="status-content">
              <div className="status-cards">
                <div className="status-card">
                  <span className="status-number">
                    {indexStatus.total_files}
                  </span>
                  <span className="status-label">已索引文件</span>
                </div>

                <div className="status-card">
                  <span className="status-number">
                    {indexStatus.total_chunks}
                  </span>
                  <span className="status-label">文本片段</span>
                </div>
              </div>

              <div className="file-list-box">
                <h3>文件列表</h3>

                {indexStatus.files && indexStatus.files.length > 0 ? (
                  <ul>
                    {indexStatus.files.map((file) => (
                      <li key={file.id}>
                        <div className="file-list-main">
                          <span className="file-name">{file.file_name}</span>
                          <span className="file-info">
                            {file.file_type} · {file.content_length} 字符
                          </span>
                        </div>

                        <button
                          className="delete-file-button"
                          onClick={() => handleDeleteFile(file.file_name)}
                        >
                          删除
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="empty-file-list">
                    暂无已索引文件。请先上传学习资料，或将学习资料放入
                    backend/data/files，然后点击“重建索引”。
                  </p>
                )}
              </div>
            </div>
          ) : (
            <p className="status-empty">
              正在加载索引状态。如果长时间没有变化，请确认后端服务是否正在运行。
            </p>
          )}
        </section>

        <section className="search-section">
          <label className="search-label">搜索关键词</label>

          <div className="search-row">
            <input
              className="search-input"
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="例如：操作系统 进程 调度"
            />

            <select
              className="type-select"
              value={fileType}
              onChange={(event) => setFileType(event.target.value)}
            >
              <option value="all">全部类型</option>
              <option value=".pdf">PDF</option>
              <option value=".docx">Word</option>
              <option value=".txt">TXT</option>
              <option value=".md">Markdown</option>
            </select>

            <select
              className="limit-select"
              value={resultLimit}
              onChange={(event) => setResultLimit(Number(event.target.value))}
            >
              <option value={5}>前 5 条</option>
              <option value={10}>前 10 条</option>
              <option value={20}>前 20 条</option>
            </select>

            <button className="search-button" onClick={handleSearch}>
              {loading ? "搜索中..." : "搜索"}
            </button>
          </div>

          <p className="search-tip">
            支持多个关键词，用空格分隔。例如：操作系统 进程。
          </p>

          {searchHistory.length > 0 && (
            <div className="history-box">
              <div className="history-header">
                <span className="history-title">最近搜索：</span>

                <button
                  className="clear-history-button"
                  onClick={clearSearchHistory}
                >
                  清空历史
                </button>
              </div>

              <div className="history-list">
                {searchHistory.map((item) => (
                  <button
                    key={item}
                    className="history-item"
                    onClick={() => handleHistorySearch(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          )}

          {errorMessage && <p className="error-message">{errorMessage}</p>}
        </section>

        <section className="result-section">
          {searchedKeyword && (
            <div className="result-summary-row">
              <div className="result-summary">
                搜索关键词：<strong>{searchedKeyword}</strong>，文件类型：
                <strong>{fileType === "all" ? "全部" : fileType}</strong>
                ，共找到 <strong>{total}</strong> 个相关片段，当前显示前{" "}
                <strong>{resultLimit}</strong> 条
              </div>

              {results.length > 0 && (
                <button
                  className="export-button"
                  onClick={handleExportMarkdown}
                >
                  导出 Markdown
                </button>
              )}
            </div>
          )}

          {results.length === 0 && searchedKeyword && !loading && (
            <div className="empty-result">没有找到匹配结果。</div>
          )}

          <div className="result-list">
            {groupedResults.map((fileGroup) => (
              <article className="file-group-card" key={fileGroup.file_path}>
                <div className="file-group-header">
                  <div>
                    <h2>{fileGroup.file_name}</h2>
                    <p>{fileGroup.file_path}</p>
                  </div>

                  <div className="file-group-meta">
                    <span>{fileGroup.file_type}</span>
                    <span>{fileGroup.chunks.length} 个相关片段</span>
                    <span>最高分：{fileGroup.max_score}</span>
                  </div>
                </div>

                <div className="chunk-list">
                  {fileGroup.chunks.map((result, index) => (
                    <div
                      className="chunk-card"
                      key={`${result.file_path}-${result.chunk_index}-${index}`}
                    >
                      <div className="chunk-card-header">
                        <span>Chunk {result.chunk_index}</span>
                        <span className="score-badge">
                          Score: {result.score}
                        </span>
                      </div>

                      <div className="meta-grid">
                        <div>
                          <span className="meta-label">起止位置</span>
                          <span>
                            {result.start_pos} - {result.end_pos}
                          </span>
                        </div>

                        <div>
                          <span className="meta-label">命中关键词</span>
                          <span>
                            {renderMatchedKeywords(result.matched_keywords)}
                          </span>
                        </div>
                      </div>

                      <div className="snippet-box">
                        <span className="meta-label">命中文本片段</span>
                        <p>
                          {highlightSnippet(
                            result.snippet,
                            result.matched_keywords
                          )}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;