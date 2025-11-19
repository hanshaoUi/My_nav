#!/bin/bash

# Docker 管理脚本

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 项目名称
PROJECT_NAME="nav-site"
IMAGE_NAME="my-nav-site:latest"

# 显示菜单
show_menu() {
    echo -e "${GREEN}================================${NC}"
    echo -e "${GREEN}   导航站 Docker 管理脚本${NC}"
    echo -e "${GREEN}================================${NC}"
    echo ""
    echo "1. 构建镜像"
    echo "2. 启动容器"
    echo "3. 停止容器"
    echo "4. 重启容器"
    echo "5. 查看日志"
    echo "6. 查看状态"
    echo "7. 进入容器"
    echo "8. 清理容器和镜像"
    echo "9. 完整部署（构建+启动）"
    echo "0. 退出"
    echo ""
    echo -n "请选择操作 [0-9]: "
}

# 构建镜像
build_image() {
    echo -e "${YELLOW}正在构建镜像...${NC}"
    docker-compose build --no-cache
    echo -e "${GREEN}✓ 镜像构建完成${NC}"
}

# 启动容器
start_container() {
    echo -e "${YELLOW}正在启动容器...${NC}"
    docker-compose up -d
    echo -e "${GREEN}✓ 容器启动成功${NC}"
    echo -e "访问地址: ${GREEN}http://localhost:3000${NC}"
}

# 停止容器
stop_container() {
    echo -e "${YELLOW}正在停止容器...${NC}"
    docker-compose down
    echo -e "${GREEN}✓ 容器已停止${NC}"
}

# 重启容器
restart_container() {
    echo -e "${YELLOW}正在重启容器...${NC}"
    docker-compose restart
    echo -e "${GREEN}✓ 容器已重启${NC}"
}

# 查看日志
view_logs() {
    echo -e "${YELLOW}查看实时日志（按 Ctrl+C 退出）${NC}"
    docker-compose logs -f
}

# 查看状态
view_status() {
    echo -e "${YELLOW}容器状态:${NC}"
    docker-compose ps
    echo ""
    echo -e "${YELLOW}资源占用:${NC}"
    docker stats --no-stream $PROJECT_NAME 2>/dev/null || echo "容器未运行"
}

# 进入容器
enter_container() {
    echo -e "${YELLOW}进入容器（输入 exit 退出）${NC}"
    docker exec -it $PROJECT_NAME sh
}

# 清理
cleanup() {
    echo -e "${RED}警告: 这将删除容器和镜像，数据目录会保留${NC}"
    read -p "确认继续? (y/N): " confirm
    if [ "$confirm" = "y" ] || [ "$confirm" = "Y" ]; then
        echo -e "${YELLOW}正在清理...${NC}"
        docker-compose down
        docker rmi $IMAGE_NAME 2>/dev/null || true
        echo -e "${GREEN}✓ 清理完成${NC}"
    else
        echo -e "${YELLOW}已取消${NC}"
    fi
}

# 完整部署
full_deploy() {
    build_image
    start_container
}

# 主循环
while true; do
    show_menu
    read choice
    echo ""
    
    case $choice in
        1) build_image ;;
        2) start_container ;;
        3) stop_container ;;
        4) restart_container ;;
        5) view_logs ;;
        6) view_status ;;
        7) enter_container ;;
        8) cleanup ;;
        9) full_deploy ;;
        0) 
            echo -e "${GREEN}再见！${NC}"
            exit 0
            ;;
        *)
            echo -e "${RED}无效选择，请重试${NC}"
            ;;
    esac
    
    echo ""
    read -p "按回车键继续..."
    clear
done
