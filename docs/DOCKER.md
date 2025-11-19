# Docker 部署指南

## 🚀 快速开始

### 方式一：使用 docker-compose（推荐）

1. **构建并启动容器**
```bash
docker-compose up -d
```

2. **查看日志**
```bash
docker-compose logs -f
```

3. **停止容器**
```bash
docker-compose down
```

4. **重启容器**
```bash
docker-compose restart
```

### 方式二：使用 docker 命令

1. **构建镜像**
```bash
docker build -t my-nav-site:latest .
```

2. **运行容器（带目录映射）**
```bash
docker run -d \
  --name nav-site \
  -p 3000:3000 \
  -v $(pwd)/index.html:/app/index.html \
  -v $(pwd)/admin.html:/app/admin.html \
  -v $(pwd)/api.js:/app/api.js \
  -v $(pwd)/script.js:/app/script.js \
  -v $(pwd)/style.css:/app/style.css \
  -v $(pwd)/style-modern.css:/app/style-modern.css \
  -v $(pwd)/server/server.js:/app/server/server.js \
  -v $(pwd)/server/data:/app/server/data \
  -v $(pwd)/server/static-projects:/app/server/static-projects \
  -v $(pwd)/server/temp:/app/server/temp \
  -e NODE_ENV=production \
  -e TZ=Asia/Shanghai \
  --restart unless-stopped \
  my-nav-site:latest
```

3. **查看日志**
```bash
docker logs -f nav-site
```

4. **停止容器**
```bash
docker stop nav-site
docker rm nav-site
```

## 📁 目录映射说明

### 代码文件映射（支持热更新）
- `./index.html` → `/app/index.html`
- `./admin.html` → `/app/admin.html`
- `./api.js` → `/app/api.js`
- `./script.js` → `/app/script.js`
- `./style.css` → `/app/style.css`
- `./style-modern.css` → `/app/style-modern.css`
- `./server/server.js` → `/app/server/server.js`

**修改这些文件后，刷新浏览器即可看到效果（前端文件）或重启容器（后端文件）**

### 数据目录映射（持久化存储）
- `./server/data` → `/app/server/data` （数据库文件）
- `./server/static-projects` → `/app/server/static-projects` （静态项目）
- `./server/temp` → `/app/server/temp` （临时文件）

**这些目录的数据会持久化保存在宿主机，容器删除后数据不丢失**

## 🔧 常用操作

### 修改前端代码
1. 直接编辑本地文件（如 `index.html`, `script.js`, `style-modern.css`）
2. 刷新浏览器即可看到修改

### 修改后端代码
1. 编辑 `server/server.js`
2. 重启容器：
```bash
docker-compose restart
```

### 查看容器状态
```bash
docker-compose ps
```

### 进入容器调试
```bash
docker exec -it nav-site sh
```

### 查看实时日志
```bash
docker-compose logs -f nav
```

### 清理容器和镜像
```bash
# 停止并删除容器
docker-compose down

# 删除镜像
docker rmi my-nav-site:latest

# 清理未使用的资源
docker system prune -a
```

## 🌐 访问应用

- **主页面**: http://localhost:3000
- **管理后台**: http://localhost:3000/admin.html

默认登录凭据（首次使用需在后端代码中配置）：
- 用户名: `admin`
- 密码: `123456`

## 🔒 安全建议

1. **修改默认密码**
   - 编辑 `server/server.js`
   - 找到用户认证部分，修改默认密码

2. **生产环境使用HTTPS**
   - 使用Nginx反向代理
   - 配置SSL证书

3. **限制访问端口**
   - 仅在内网使用，或配置防火墙规则

## 📦 NAS 部署指南

### 群晖 NAS (Synology)

1. 安装 Docker 套件
2. 上传项目文件到 NAS（如 `/docker/nav-site`）
3. SSH 登录 NAS：
```bash
cd /volume1/docker/nav-site
sudo docker-compose up -d
```

### 威联通 NAS (QNAP)

1. 安装 Container Station
2. 创建容器，使用 docker-compose.yml
3. 映射端口 3000
4. 设置开机自启

## 🛠️ 故障排除

### 容器无法启动
```bash
# 查看详细日志
docker-compose logs

# 检查端口占用
netstat -ano | findstr 3000  # Windows
lsof -i :3000                 # Linux/Mac
```

### 代码修改不生效
```bash
# 检查volume映射
docker inspect nav-site | grep Mounts -A 20

# 重启容器
docker-compose restart
```

### 数据丢失
确保数据目录正确映射：
```bash
# 检查数据目录
docker exec nav-site ls -la /app/server/data
```

## 🔄 更新镜像

```bash
# 重新构建镜像
docker-compose build --no-cache

# 重启服务
docker-compose up -d
```

## 📊 性能优化

### 使用多阶段构建（可选）
修改 Dockerfile，分离构建和运行环境

### 资源限制
在 docker-compose.yml 中添加：
```yaml
services:
  nav:
    deploy:
      resources:
        limits:
          cpus: '1'
          memory: 512M
```

## 🎯 生产环境建议

1. 使用环境变量管理敏感信息
2. 配置日志轮转
3. 定期备份数据目录
4. 监控容器健康状态
5. 使用Docker Swarm或Kubernetes进行编排（大规模部署）

---

**祝部署顺利！** 🎉
