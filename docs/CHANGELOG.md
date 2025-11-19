# 更新日志

所有重要更改都将记录在此文件中。

格式基于 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.0.0/)，
并且遵循 [语义化版本](https://semver.org/lang/zh-CN/)。

## [1.0.0] - 2025-11-19

### 新增
- 🎨 全新Apple风格UI设计
  - 毛玻璃效果（Glass-morphism）
  - 精致阴影和圆角
  - 流畅的动画过渡
  - 深色模式支持
- 🔐 用户认证系统
  - Session认证
  - 登录/登出功能
- 📊 管理后台
  - 导航链接CRUD操作
  - 分类排序管理
  - 数据备份/恢复
  - 静态项目管理
- 🔥 热点新闻聚合
  - 支持多平台（微博、知乎、GitHub等）
  - 实时数据更新
- 🌐 多搜索引擎支持
  - 百度、Google、必应、知乎等
  - 一键切换
- 🐳 Docker支持
  - 完整的Docker配置
  - docker-compose一键部署
  - 代码热更新支持
  - 数据持久化
- 📦 静态项目托管
  - 上传ZIP包自动解压
  - 独立访问路径
- 📱 完全响应式设计
  - 桌面、平板、手机全适配
  - 5档响应式断点

### 技术栈
- 前端：原生JavaScript + HTML5 + CSS3
- 后端：Node.js + Express
- 认证：express-session
- 容器化：Docker + Docker Compose
- 设计：Apple Design System

### 文档
- README.md - 项目说明
- DOCKER.md - Docker部署详细指南
- 部署指南.md - NAS部署指南
- LICENSE - MIT协议

## [计划中]

### 即将推出
- [ ] 图标库集成
- [ ] 更多热榜平台
- [ ] PWA支持
- [ ] 导入/导出Chrome书签
- [ ] 多语言支持
- [ ] 主题自定义
- [ ] 搜索历史记录
- [ ] 标签系统

---

**格式说明：**
- `新增` - 新功能
- `修改` - 现有功能的变更
- `弃用` - 即将移除的功能
- `移除` - 已移除的功能
- `修复` - Bug修复
- `安全` - 安全相关修复
