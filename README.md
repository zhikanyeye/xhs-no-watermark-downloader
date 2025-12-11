# 小红书图文去水印工具

一个用于辅助下载小红书图文（图片）并在本地处理水印的示例项目，目前已改造为 **Vue 前端 + Cloudflare Workers 后端 API** 的形式。

> 使用前请确保遵守小红书的服务条款和相关法律法规，只在获得授权、且不侵犯他人权益的前提下使用本工具。

## 功能规划

- 输入小红书分享链接 / 文案
- （后端）解析并提取图文中的图片地址（当前为示例数据，占位，后续按需实现）
- 在浏览器中预览图片
- 提供图片下载能力（去水印与实际解析逻辑需保证合法合规）

## 项目结构

- `frontend/`：Vue + Vite 前端单页应用
  - 负责输入小红书链接/文案、调用后端 API、展示图片网格+下载按钮
- `worker/`：Cloudflare Workers 后端 API
  - 暴露 `POST /api/parse` 接口，接收 `shareText`，当前返回示例图片数据，预留真实解析逻辑的位置
- 根目录下原始的 `index.html` 为最初的静态 DEMO，可视需要保留或删除

## 本地开发

### 前端（Vue + Vite）

1. 安装依赖：

   ```bash
   cd frontend
   npm install
   ```

2. 启动开发服务：

   ```bash
   npm run dev
   ```

   默认访问地址：`http://localhost:5173`

> 如需在本地联调后端 API，请确保 Worker 也在本地跑起来（见下文），并在 `frontend` 目录下新建 `.env.local`：
>
> ```bash
> VITE_API_BASE=http://127.0.0.1:8787
> ```

### 后端（Cloudflare Worker API）

1. 安装依赖：

   ```bash
   cd worker
   npm install
   ```

2. 本地开发（需先登录 Cloudflare，一次性执行 `npx wrangler login`）：

   ```bash
   npm run dev
   ```

   默认监听：`http://127.0.0.1:8787`

3. 接口约定（当前为示例实现，返回占位图片）：

   - 请求：`POST /api/parse`
   - 请求体(JSON)：

     ```json
     { "shareText": "小红书分享文案或链接" }
     ```

   - 返回(JSON)：

     ```json
     {
       "success": true,
       "images": [
         { "url": "https://...", "filename": "xhs-image-1.jpg" }
       ],
       "message": ""
     }
     ```

真实解析逻辑请在 `worker/src/worker.js` 中的 `TODO` 部分按合规方式实现。

## 部署（简要）

- **后端 Worker**：
  - 在 `worker` 目录执行：

    ```bash
    npm run deploy
    ```

  - 部署完成后会得到一个类似 `https://xhs-no-watermark-api.xxx.workers.dev` 的地址，对应 `VITE_API_BASE`

- **前端**（推荐 Cloudflare Pages）：
  - 在 Pages 中选择本仓库，Root 目录设置为 `frontend`，Build 命令为 `npm run build`，输出目录为 `dist`
  - 在 Pages 环境变量中配置：`VITE_API_BASE = https://xhs-no-watermark-api.xxx.workers.dev`
