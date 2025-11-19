# 贡献指南

感谢你考虑为本项目做出贡献！

## 🤝 如何贡献

### 报告Bug

如果你发现了Bug，请[创建Issue](../../issues/new)并包含以下信息：

- **Bug描述**：清晰简洁的描述
- **复现步骤**：详细的操作步骤
- **预期行为**：你期望发生什么
- **实际行为**：实际发生了什么
- **环境信息**：
  - 操作系统
  - 浏览器版本
  - Node.js版本
  - Docker版本（如果使用）

### 建议新功能

如果你有新功能建议，请[创建Issue](../../issues/new)并说明：

- **功能描述**：你希望添加什么功能
- **使用场景**：为什么需要这个功能
- **可能的实现**：如果有想法，描述一下如何实现

### 提交代码

1. **Fork仓库**
   ```bash
   # 克隆你fork的仓库
   git clone https://github.com/你的用户名/nav-site.git
   cd nav-site
   ```

2. **创建分支**
   ```bash
   git checkout -b feature/新功能名称
   # 或
   git checkout -b fix/bug修复描述
   ```

3. **进行修改**
   - 遵循现有代码风格
   - 添加必要的注释
   - 确保代码可以运行

4. **测试**
   ```bash
   # 本地启动测试
   cd server && npm install && npm start
   
   # 或使用Docker测试
   docker-compose up -d
   ```

5. **提交**
   ```bash
   git add .
   git commit -m "描述你的修改"
   ```

6. **推送**
   ```bash
   git push origin feature/新功能名称
   ```

7. **创建Pull Request**
   - 在GitHub上创建PR
   - 填写PR模板
   - 等待代码审查

## 📝 代码规范

### JavaScript

- 使用ES6+语法
- 使用驼峰命名法
- 添加必要的注释
- 保持代码简洁易读

```javascript
// 好的示例
async function loadUserData() {
    try {
        const data = await API.getData();
        return data;
    } catch (error) {
        console.error('加载失败:', error);
        return null;
    }
}

// 避免
function load(){let d=getData();return d;}
```

### CSS

- 使用CSS变量定义主题
- 保持选择器简洁
- 移动端优先的响应式设计

```css
/* 好的示例 */
.card {
    background: var(--card-bg);
    padding: var(--spacing-md);
    border-radius: var(--radius-lg);
}

/* 避免 */
.card{background:#fff;padding:20px;}
```

### 提交信息

遵循约定式提交规范：

```
类型(范围): 简短描述

详细描述（可选）

相关Issue（可选）
```

**类型：**
- `feat`: 新功能
- `fix`: Bug修复
- `docs`: 文档更新
- `style`: 代码格式（不影响代码运行）
- `refactor`: 重构
- `perf`: 性能优化
- `test`: 添加测试
- `chore`: 构建过程或辅助工具的变动

**示例：**
```
feat(ui): 添加深色模式切换按钮

- 在头部添加主题切换按钮
- 使用localStorage保存用户偏好
- 自动检测系统主题

Closes #123
```

## 🎯 开发流程

### 本地开发

```bash
# 1. 安装依赖
cd server
npm install

# 2. 启动开发服务器
npm start

# 3. 访问
# 浏览器打开 http://localhost:3000
```

### Docker开发

```bash
# 1. 构建镜像
docker-compose build

# 2. 启动容器
docker-compose up -d

# 3. 查看日志
docker-compose logs -f

# 4. 停止
docker-compose down
```

## 📚 项目结构

```
nav/
├── index.html          # 主页面
├── admin.html         # 管理后台
├── api.js             # API客户端
├── script.js          # 前端逻辑
├── style.css          # 基础样式
├── style-modern.css   # Apple风格样式
├── server/
│   ├── server.js      # 后端服务
│   ├── package.json   # 依赖配置
│   └── data/          # 数据存储
├── Dockerfile         # Docker配置
├── docker-compose.yml # Docker Compose
└── README.md          # 项目说明
```

## ✅ PR检查清单

提交PR前请确认：

- [ ] 代码可以正常运行
- [ ] 没有引入新的Bug
- [ ] 添加了必要的注释
- [ ] 更新了相关文档
- [ ] 提交信息清晰明确
- [ ] 遵循了代码规范

## 💬 社区

- 提问题：[GitHub Issues](../../issues)
- 功能建议：[GitHub Issues](../../issues)
- 贡献代码：[Pull Requests](../../pulls)

## 📄 许可证

贡献的代码将采用 [MIT License](LICENSE)。

---

**再次感谢你的贡献！** 🎉
