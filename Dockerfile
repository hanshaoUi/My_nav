# 使用官方Node.js 18 Alpine镜像作为基础镜像（体积小）
FROM node:18-alpine

# 设置工作目录
WORKDIR /app

# 安装基础工具
RUN apk add --no-cache tzdata && \
    cp /usr/share/zoneinfo/Asia/Shanghai /etc/localtime && \
    echo "Asia/Shanghai" > /etc/timezone

# 复制package.json和package-lock.json（利用Docker缓存层）
COPY server/package*.json ./server/

# 安装依赖
WORKDIR /app/server
RUN npm install --production

# 切回根目录
WORKDIR /app

# 复制前端文件
COPY public/ ./public/

# 复制后端文件
COPY server/server.js ./server/

# 创建必要的目录结构
RUN mkdir -p server/data server/static-projects server/temp

# 暴露端口
EXPOSE 3000

# 设置环境变量
ENV NODE_ENV=production \
    PORT=3000

# 启动命令
CMD ["node", "server/server.js"]
