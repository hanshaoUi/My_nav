# 🧭 我的导航站

一个现代化、极简的个人导航网站，采用 Apple 风格设计，支持分类管理、热点新闻展示和静态项目托管。

## ✨ 特性

- 🎨 **Apple 风格设计** - 毛玻璃效果、精致阴影、流畅动画
- 📱 **完全响应式** - 支持桌面、平板、手机各种屏幕尺寸
- 🔐 **用户认证** - Session 认证，安全可靠
- 📊 **管理后台** - 可视化管理导航链接、分类排序
- 🔥 **热点新闻** - 聚合多平台热榜（微博、知乎、GitHub等）
- 🌐 **静态项目托管** - 支持上传和管理静态网页项目
- 🎯 **智能搜索** - 多引擎切换（百度、Google、必应等）
- 🌓 **深色模式** - 支持亮色/深色主题切换
- 🐳 **Docker 支持** - 一键部署，支持代码热更新

## 📸 预览

- **主页面**: 分类导航 + 搜索引擎 + 热点新闻
- **管理后台**: 链接管理 + 分类排序 + 备份恢复 + 静态项目管理

## 🚀 快速开始

### 本地开发

```bash
# 安装依赖
cd server
npm install

# 启动后端服务
npm start

# 访问应用
浏览器打开 http://localhost:3000
```

### Docker 部署（推荐）

```bash
# 使用 docker-compose（推荐）
docker-compose up -d

# 或使用管理脚本
./docker-run.sh
```

详细的 Docker 部署说明请查看 [DOCKER.md](./DOCKER.md)

## 📁 项目结构

```
nav/
├── index.html              # 主页面
├── admin.html             # 管理后台
├── api.js                 # API 客户端
├── script.js              # 前端逻辑
├── style.css              # 基础样式
├── style-modern.css       # Apple 风格样式
├── server/
│   ├── server.js          # 后端服务
│   ├── package.json       # 依赖配置
│   ├── data/              # 数据文件
│   ├── static-projects/   # 静态项目
│   └── temp/              # 临时文件
├── Dockerfile             # Docker 镜像配置
├── docker-compose.yml     # Docker Compose 配置
├── .dockerignore          # Docker 忽略文件
└── README.md              # 项目说明
```

## 🔧 技术栈

- **前端**: 原生 JavaScript + HTML5 + CSS3
- **后端**: Node.js + Express
- **认证**: express-session
- **文件处理**: multer, adm-zip
- **容器化**: Docker + Docker Compose

## 🌐 功能说明

### 主页功能

1. **搜索引擎** - 支持多引擎切换搜索
2. **热点新闻** - 5 个平台的实时热榜
3. **分类导航** - 一级+二级分类结构
4. **链接卡片** - 展示网站图标、名称、描述

### 管理后台

1. **链接管理** - 增删改查导航链接
2. **分类管理** - 自定义分类排序
3. **备份恢复** - 数据导入导出
4. **静态项目** - 上传 ZIP 包托管静态网页
5. **批量操作** - 支持批量删除、导出

## 🐳 Docker 部署优势

- ✅ **代码热更新** - 映射本地文件，修改代码无需重新构建
- ✅ **数据持久化** - 数据目录映射到宿主机，容器删除数据不丢失
- ✅ **一键部署** - docker-compose 快速启动
- ✅ **跨平台** - 支持 Linux、macOS、Windows、NAS
- ✅ **资源隔离** - 独立运行环境，不污染系统

## 🔐 安全配置

1. **修改默认密码** - 编辑 `server/server.js` 中的认证逻辑
2. **使用 HTTPS** - 生产环境建议配置 SSL 证书
3. **限制访问** - 使用防火墙或 Nginx 反向代理

## 📝 使用说明

### 首次登录

- 访问: http://localhost:3000/admin.html
- 默认用户名: `admin`
- 默认密码: `123456`（请及时修改）

### 添加导航链接

1. 登录管理后台
2. 点击"添加链接"
3. 填写网站信息（名称、URL、图标、描述、分类）
4. 保存

### 分类排序

1. 进入"分类管理"
2. 拖拽调整一级/二级分类顺序
3. 保存排序

### 静态项目托管

1. 准备静态网页项目（HTML/CSS/JS）
2. 打包为 ZIP 文件
3. 在管理后台上传
4. 通过 `/static-projects/项目名称/` 访问

## 🎨 自定义样式

所有样式集中在 `style-modern.css`，采用 CSS 变量设计：

```css
:root {
    --apple-blue: #0071e3;       /* 主题色 */
    --bg-primary: #ffffff;       /* 背景色 */
    --text-primary: #1d1d1f;    /* 文字颜色 */
    --radius-lg: 18px;           /* 圆角大小 */
    --spacing-md: 20px;          /* 间距 */
}
```

## 📦 NAS 部署

支持群晖、威联通等 NAS 设备：

```bash
# 群晖 NAS
cd /volume1/docker/nav-site
sudo docker-compose up -d

# 威联通 NAS
使用 Container Station 图形界面导入 docker-compose.yml
```

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT License

---

**享受你的个人导航站！** 🎉
