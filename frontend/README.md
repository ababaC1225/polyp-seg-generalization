# PolypLab 前端

结肠镜息肉图像分割跨数据集泛化研究平台的 Vue 前端。

## 技术栈

- Vue 3
- Vue Router
- Vite
- ESLint、Oxlint 和 Prettier

## 本地运行

```bash
npm install
npm run dev
```

开发服务器固定运行在 `http://localhost:5274/`。项目启用了严格端口检查；如果端口被占用，Vite 会直接报错，而不会自动切换到其他项目可能使用的端口。

可用命令：

```bash
npm run format
npm run lint
npm run build
npm run preview
```

## 图片识别

开发服务器会将 `/api` 代理到 `http://127.0.0.1:8100`。先在仓库根目录启动 Python API：

```bash
PYTHON="$(cat .local/python)"
"$PYTHON" -m pip install -r requirements-web.txt
"$PYTHON" -m uvicorn api.main:app --host 127.0.0.1 --port 8100
```

随后打开首页，即可上传 JPG/PNG 并查看真实模型生成的掩膜、概率图和叠加图。二值化阈值可在“高级设置”中调整。

项目概览（`/overview`）、训练方法、数据管理与模型评估收在侧栏“研究与方法”中，首页底部也提供默认折叠的相关入口。旧地址 `/prediction` 会自动跳转至识别首页。模型训练任务目前仍是界面展示，尚未接入任务调度 API。

## 配色与动画

顶部可切换鸢尾紫、深海青和日落橙三套主题，浏览器会记住选择。旁边的动效开关可关闭动画，也会自动遵循系统的“减少动态效果”设置。

首页的分层图示支持重播；上传后显示就绪反馈，真实推理请求进行时显示扫描动效，返回结果后支持三种结果视图的过渡切换。图示为分割流程示意，不代表真实模型输出；识别结果仍来自原有 API。
