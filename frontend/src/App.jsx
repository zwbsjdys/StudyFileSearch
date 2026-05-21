import { useState } from "react";
import "./App.css";

const API_BASE_URL = "http://127.0.0.1:8000";

function App() {
  const [keyword, setKeyword] = useState("");
  const [results, setResults] = useState([]);
  const [total, setTotal] = useState(0);
  const [searchedKeyword, setSearchedKeyword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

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
        `${API_BASE_URL}/api/search?keyword=${encodeURIComponent(trimmedKeyword)}`
      );

      if (!response.ok) {
        throw new Error("搜索请求失败");
      }

      const data = await response.json();

      setResults(data.results || []);
      setTotal(data.total || 0);
      setSearchedKeyword(data.keyword || trimmedKeyword);
    } catch (error) {
      console.error(error);
      setErrorMessage("无法连接后端服务，请确认 FastAPI 后端正在运行。");
    } finally {
      setLoading(false);
    }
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

  return (
    <div className="page">
      <header className="header">
        <h1>StudyFileSearch</h1>
        <p>本地学习资料检索系统</p>
      </header>

      <main className="main-card">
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

            <button className="search-button" onClick={handleSearch}>
              {loading ? "搜索中..." : "搜索"}
            </button>
          </div>

          <p className="search-tip">
            支持多个关键词，用空格分隔。例如：操作系统 进程。
          </p>

          {errorMessage && <p className="error-message">{errorMessage}</p>}
        </section>

        <section className="result-section">
          {searchedKeyword && (
            <div className="result-summary">
              搜索关键词：<strong>{searchedKeyword}</strong>，共找到{" "}
              <strong>{total}</strong> 个相关片段
            </div>
          )}

          {results.length === 0 && searchedKeyword && !loading && (
            <div className="empty-result">没有找到匹配结果。</div>
          )}

          <div className="result-list">
            {results.map((result, index) => (
              <article className="result-card" key={`${result.file_path}-${result.chunk_index}-${index}`}>
                <div className="result-card-header">
                  <h2>{result.file_name}</h2>
                  <span className="score-badge">Score: {result.score}</span>
                </div>

                <div className="meta-grid">
                  <div>
                    <span className="meta-label">文件类型</span>
                    <span>{result.file_type}</span>
                  </div>

                  <div>
                    <span className="meta-label">Chunk 编号</span>
                    <span>{result.chunk_index}</span>
                  </div>

                  <div>
                    <span className="meta-label">起止位置</span>
                    <span>
                      {result.start_pos} - {result.end_pos}
                    </span>
                  </div>
                </div>

                <div className="matched-keywords">
                  <span className="meta-label">命中关键词</span>
                  <p>{renderMatchedKeywords(result.matched_keywords)}</p>
                </div>

                <div className="snippet-box">
                  <span className="meta-label">命中文本片段</span>
                  <p>{result.snippet}</p>
                </div>

                <p className="file-path">{result.file_path}</p>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;