# StudyFileSearch 本地学习资料检索系统

StudyFileSearch 是一个面向大学生学习资料管理场景的本地文档检索系统。用户可以将 txt、md、pdf、docx 等学习资料放入指定文件夹，系统会自动读取文件内容、进行文本分块、建立 SQLite 索引，并支持通过关键词快速检索相关文本片段。

## 一、项目背景

在日常学习中，课程资料、笔记、真题、报告、电子书等文件通常分散在多个文档中。随着文件数量增加，手动打开文件查找内容效率较低。

本项目尝试解决的问题是：

- 如何快速知道某个知识点出现在哪些学习资料中
- 如何在多个文档中搜索关键词
- 如何定位到具体相关文本片段
- 如何为后续智能问答和知识库系统打基础

## 二、主要功能

目前项目已经实现：

- 支持读取 txt、md、pdf、docx 文件
- 支持本地文件夹资料扫描
- 支持文本分块 chunk
- 支持 SQLite 存储文件索引和文本片段
- 支持多关键词搜索
- 支持搜索结果相关度评分
- 支持按文件类型筛选
- 支持限制搜索结果数量
- 支持搜索关键词高亮
- 支持前端重建索引
- 支持查看当前索引状态和文件列表
- 支持最近搜索历史
- 支持清空搜索历史

## 三、技术栈

### 后端

- Python
- FastAPI
- SQLite
- pypdf
- python-docx

### 前端

- React
- Vite
- JavaScript
- CSS

### 工程工具

- Git
- GitHub
- VSCode

## 四、项目结构

```text
StudyFileSearch/
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── file_reader.py
│   │   ├── chunker.py
│   │   ├── search_engine.py
│   │   ├── database.py
│   │   └── indexer.py
│   ├── data/
│   │   ├── files/
│   │   └── study_file_search.db
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   └── App.css
│   ├── package.json
│   └── vite.config.js
│
├── README.md
└── .gitignore
```

## 五、后端模块说明

### main.py

FastAPI 主入口文件，负责提供后端接口，包括：

- 测试后端运行状态
- 查看文件列表
- 查看 chunk 信息
- 重建索引
- 查看索引状态
- 搜索文档内容

### file_reader.py

负责读取本地学习资料文件，目前支持：

- `.txt`
- `.md`
- `.pdf`
- `.docx`

### chunker.py

负责将完整文档内容拆分成多个文本片段，便于搜索和后续扩展智能问答。

### search_engine.py

负责多关键词搜索、命中次数统计、相关度评分和结果排序。

### database.py

负责 SQLite 数据库连接、建表、插入文件信息、插入 chunk、读取索引数据。

### indexer.py

负责重建资料索引，流程包括：

```text
扫描文件夹 → 读取文件 → 文本分块 → 写入 SQLite
```

## 六、运行方式

### 1. 启动后端

进入后端目录：

```bash
cd backend
```

创建并激活虚拟环境：

```bash
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

安装依赖：

```bash
pip install -r requirements.txt
```

启动 FastAPI：

```bash
uvicorn app.main:app --reload
```

后端地址：

```text
http://127.0.0.1:8000
```

接口文档：

```text
http://127.0.0.1:8000/docs
```

### 2. 启动前端

进入前端目录：

```bash
cd frontend
```

安装依赖：

```bash
npm install
```

启动前端：

```bash
npm run dev
```

前端地址：

```text
http://localhost:5173/
```

## 七、使用流程

1. 将学习资料文件放入：

```text
backend/data/files/
```

2. 启动后端和前端。

3. 在前端页面点击：

```text
重建索引
```

4. 输入关键词搜索，例如：

```text
操作系统 进程 调度
```

5. 查看相关文件、chunk 编号、命中关键词、相关度分数和文本片段。

## 八、核心流程

```text
本地学习资料
    ↓
文件读取
    ↓
文本分块
    ↓
SQLite 建立索引
    ↓
关键词搜索
    ↓
相关度评分排序
    ↓
React 前端展示
```

## 九、当前版本不足

当前版本仍有一些不足：

- PDF 解析效果依赖原文件质量
- 暂不支持图片 OCR
- 搜索方式仍以关键词匹配为主
- 暂不支持语义搜索
- 暂不支持根据文档内容进行问答
- 暂不支持用户登录和多用户资料管理

## 十、后续优化方向

后续可以继续扩展：

- 增加上传文件功能
- 增加删除文件和重新索引单个文件功能
- 增加搜索结果按文件分组
- 增加更精细的关键词高亮
- 增加向量搜索
- 增加 RAG 文档问答能力
- 增加项目截图和在线演示说明

## 十一、项目定位

本项目不是简单的文件管理工具，而是一个面向学习资料场景的本地检索系统。它结合了文件解析、文本处理、数据库索引、后端接口和前端交互，后续可以继续升级为个人知识库或智能问答系统。
