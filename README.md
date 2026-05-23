# StudyFileSearch 本地学习资料检索系统

StudyFileSearch 是一个面向大学生学习资料管理场景的本地文档检索系统。用户可以通过前端页面上传 txt、md、pdf、docx 等学习资料，系统会自动读取文件内容、进行文本分块、建立 SQLite 索引，并支持通过关键词快速检索相关文本片段。

项目支持搜索结果按文件分组展示、关键词高亮、文件类型筛选、搜索历史记录、资料上传与删除，以及将搜索结果导出为 Markdown 文件，方便后续整理为学习笔记。

## 一、项目背景

在日常学习中，课程资料、笔记、真题、报告、电子书等文件通常分散在多个文档中。随着文件数量增加，手动打开文件查找内容效率较低。

本项目尝试解决的问题是：

- 如何快速知道某个知识点出现在哪些学习资料中
- 如何在多个文档中搜索关键词
- 如何定位到具体相关文本片段
- 如何将检索结果整理成可保存的学习笔记
- 如何为后续智能问答和知识库系统打基础

## 二、主要功能

目前项目已经实现：

- 支持读取 txt、md、pdf、docx 文件
- 支持通过前端页面上传学习资料
- 支持删除已上传的学习资料
- 支持上传后自动重建索引
- 支持删除文件后自动重建索引
- 支持本地文件夹资料扫描
- 支持文本分块 chunk
- 支持 SQLite 存储文件索引和文本片段
- 支持多关键词搜索
- 支持搜索结果相关度评分
- 支持按文件类型筛选
- 支持限制搜索结果数量
- 支持搜索关键词高亮
- 支持搜索结果按文件分组展示
- 支持前端手动重建索引
- 支持查看当前索引状态和文件列表
- 支持页面启动时自动加载索引状态
- 支持最近搜索历史
- 支持清空搜索历史
- 支持将搜索结果导出为 Markdown 文件

## 项目截图

### 首页与资料库状态

![首页与资料库状态](docs/images/home.png)

### 搜索结果展示

![搜索结果展示](docs/images/search-result.png)

### 文件上传与管理

![文件上传与管理](docs/images/file-management.png)

### Markdown 导出结果

![Markdown 导出结果](docs/images/export-markdown.png)

## 三、技术栈

### 后端

- Python
- FastAPI
- SQLite
- pypdf
- python-docx
- python-multipart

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
│   │   ├── __init__.py
│   │   ├── main.py
│   │   ├── file_reader.py
│   │   ├── chunker.py
│   │   ├── search_engine.py
│   │   ├── database.py
│   │   ├── indexer.py
│   │   └── utils/
│   │       └── __init__.py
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
│   ├── package-lock.json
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
- 上传学习资料
- 删除学习资料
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

每个 chunk 会保存：

- chunk 编号
- 文本内容
- 起始位置
- 结束位置

### search_engine.py

负责搜索核心逻辑，包括：

- 多关键词拆分
- 命中次数统计
- 相关度评分
- 搜索结果排序
- 命中文本片段截取

### database.py

负责 SQLite 数据库操作，包括：

- 创建数据库连接
- 初始化数据表
- 清空旧索引
- 插入文件信息
- 插入文本 chunk
- 读取文件索引
- 读取 chunk 数据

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

### 方式一：通过页面上传资料

1. 启动后端和前端。

2. 在前端页面选择 txt、md、pdf 或 docx 文件。

3. 点击：

```text
上传文件
```

4. 文件上传成功后，系统会自动重建索引。

5. 输入关键词搜索，例如：

```text
操作系统 进程 调度
```

6. 查看相关文件、chunk 编号、命中关键词、相关度分数和文本片段。

7. 如需保存搜索结果，可以点击：

```text
导出 Markdown
```

8. 如需删除资料，可以在文件列表中点击：

```text
删除
```

删除后系统会自动重建索引。

### 方式二：手动放入资料文件

1. 将学习资料文件放入：

```text
backend/data/files/
```

2. 启动后端和前端。

3. 在前端页面点击：

```text
重建索引
```

4. 输入关键词搜索。

5. 查看搜索结果。

## 八、核心流程

```text
学习资料上传 / 本地文件夹资料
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
按文件分组展示结果
    ↓
导出 Markdown 搜索笔记
```

## 九、接口说明

### 根路径测试

```text
GET /
```

用于确认后端是否运行成功。

### 获取文件列表

```text
GET /api/files
```

从本地资料文件夹中读取当前可识别的文件列表。

### 获取文本分块

```text
GET /api/chunks
```

直接从本地文件中读取内容并生成 chunk，用于调试分块逻辑。

### 上传文件

```text
POST /api/upload
```

上传 txt、md、pdf、docx 文件到资料文件夹。

### 删除文件

```text
DELETE /api/files/{file_name}
```

删除指定学习资料文件，并自动重建索引。

### 重建索引

```text
POST /api/index
```

扫描资料文件夹，读取文件内容，进行文本分块，并写入 SQLite 数据库。

### 查看索引状态

```text
GET /api/index/status
```

查看当前已索引文件数、文本片段数和文件列表。

### 查看数据库 chunk

```text
GET /api/db/chunks
```

查看数据库中已经保存的文本片段。

### 搜索资料

```text
GET /api/search
```

支持参数：

```text
keyword：搜索关键词
file_type：文件类型筛选，默认 all
limit：返回结果数量限制，默认 10
```

示例：

```text
/api/search?keyword=操作系统%20进程&file_type=all&limit=10
```

## 十、搜索评分说明

当前版本采用简单关键词评分规则：

```text
相关度分数 = 关键词总命中次数 + 命中不同关键词数量 × 5
```

例如，用户搜索：

```text
操作系统 进程 调度
```

某个文本片段中：

```text
操作系统：2 次
进程：3 次
调度：1 次
```

则：

```text
关键词总命中次数 = 2 + 3 + 1 = 6
命中不同关键词数量 = 3
相关度分数 = 6 + 3 × 5 = 21
```

这种规则可以让同时命中多个关键词的文本片段排在更靠前的位置。

## 十一、当前版本不足

当前版本仍有一些不足：

- PDF 解析效果依赖原文件质量
- 暂不支持图片 OCR
- 搜索方式仍以关键词匹配为主
- 暂不支持语义搜索
- 暂不支持根据文档内容进行问答
- 暂不支持重新索引单个文件
- 暂不支持文件内容在线预览
- 暂不支持用户登录和多用户资料管理

## 十二、后续优化方向

后续可以继续扩展：

- 增加重新索引单个文件功能
- 增加搜索结果展开 / 收起
- 增加文件内容预览功能
- 增加更精细的关键词高亮
- 增加向量搜索
- 增加 RAG 文档问答能力
- 增加项目截图和在线演示说明
- 增加 Docker 部署配置
- 增加在线部署版本

## 十三、项目定位

本项目不是简单的文件管理工具，而是一个面向学习资料场景的本地检索系统。

它结合了：

- 文件解析
- 文本处理
- 数据库索引
- 后端接口
- 前端交互
- 搜索结果导出

后续可以继续升级为个人知识库或智能问答系统。