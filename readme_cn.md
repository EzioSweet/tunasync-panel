# Tunasync 控制面板

基于网页的 tunasync 管理控制台。

## 📸 预览

![Preview](pics/tunasync-panel-preview.webp)

## ✨ 功能特性

- 现代化的网页交互界面
- 基于 Koa.js 的独立后端 API
- 采用 monorepo 结构，便于开发和依赖管理

## 🧩 功能模块

- 镜像站点状态展示 ✅
- 镜像站点配置修改 ✅
- 网站国际化支持 ✅
- Rsync 镜像测试 ✅
- Git 镜像测试 ⏳
- 其他命令镜像测试 ⏳
- 单个镜像精细控制 ⏳
- Docker 支持 ❌

## 🛠️ 技术栈

- **前端**: 
  - [Preact](https://preactjs.com/)
  - [Vite](https://vitejs.dev/)
- **后端**:
  - [Koa.js](https://koajs.com/)

## 🚀 快速开始

### 环境准备

- [Node.js](https://nodejs.org/) (推荐 LTS 版本)
- [npm](https://www.npmjs.com/)

### 安装步骤

1. 克隆仓库：
   ```sh
   git clone https://github.com/EzioSweet/tunasync-panel.git
   cd tunasync-panel
   ```

2. 在根目录安装所有依赖：
   ```sh
   npm install
   ```

### 运行应用

在根目录执行以下命令可同时启动前端开发服务器和后端服务：

```sh
npm start
```

这将：
- 启动前端服务，默认访问 `http://localhost:5173` (如果 5173 端口被占用会自动切换)
- 启动后端服务

## 📂 项目结构

采用 npm workspaces 的 monorepo 结构：

```
.
├── packages/
│   ├── backend/      # Koa.js 后端
│   └── frontend/     # Preact 前端
├── package.json      # 根目录 package.json
└── readme_cn.md
└── readme.md
```

## 📄 许可证

本项目采用 BSD-3-Clause 许可证，详见 `package.json` 文件。