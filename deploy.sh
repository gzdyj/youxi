#!/bin/bash

# 游戏大厅 Docker 镜像构建和推送脚本
# 使用方法：./deploy.sh <your-dockerhub-username>

set -e

# 检查参数
if [ -z "$1" ]; then
    echo "错误：请提供你的 Docker Hub 用户名"
    echo "使用方法：./deploy.sh <your-dockerhub-username>"
    exit 1
fi

DOCKER_USERNAME=$1
IMAGE_NAME="game-hub"
VERSION="latest"

echo "=========================================="
echo "游戏大厅 Docker 镜像构建和推送"
echo "=========================================="
echo ""

# 检查 Docker 是否运行
if ! docker info > /dev/null 2>&1; then
    echo "错误：Docker 未运行，请先启动 Docker Desktop"
    exit 1
fi

echo "✓ Docker 正在运行"
echo ""

# 构建 Docker 镜像
echo "正在构建 Docker 镜像..."
docker build -t ${DOCKER_USERNAME}/${IMAGE_NAME}:${VERSION} .
docker tag ${DOCKER_USERNAME}/${IMAGE_NAME}:${VERSION} ${DOCKER_USERNAME}/${IMAGE_NAME}:$(date +%Y%m%d-%H%M%S)
echo "✓ 镜像构建完成"
echo ""

# 登录 Docker Hub
echo "正在登录 Docker Hub..."
echo "请输入你的 Docker Hub 密码/Token："
docker login
echo "✓ 登录成功"
echo ""

# 推送镜像到 Docker Hub
echo "正在推送镜像到 Docker Hub..."
docker push ${DOCKER_USERNAME}/${IMAGE_NAME}:${VERSION}
docker push ${DOCKER_USERNAME}/${IMAGE_NAME}:$(date +%Y%m%d-%H%M%S)
echo "✓ 镜像推送完成"
echo ""

echo "=========================================="
echo "部署完成！"
echo "=========================================="
echo ""
echo "镜像信息："
echo "  名称：${DOCKER_USERNAME}/${IMAGE_NAME}"
echo "  标签：${VERSION}, $(date +%Y%m%d-%H%M%S)"
echo ""
echo "拉取和运行："
echo "  docker pull ${DOCKER_USERNAME}/${IMAGE_NAME}:latest"
echo "  docker run -d -p 8080:80 --name game-hub ${DOCKER_USERNAME}/${IMAGE_NAME}:latest"
echo ""
echo "或使用 docker-compose："
echo "  docker-compose up -d"
echo ""
