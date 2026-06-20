# =====================================================
# Game Hub — 一行命令部署工具
# 用法:
#   make deploy DOCKER_USER=gz    # 一键构建+推送到 Docker Hub
#   make start                     # 构建+本地运行
#   make run                       # 仅运行容器
#   make stop                      # 停止容器
# =====================================================

DOCKER_USER   ?= your-dockerhub-username
IMAGE_NAME    ?= game-hub
VERSION       ?= latest
CONTAINER_PORT ?= 8080

.PHONY: help build run stop clean start push deploy login git-init all

help:
	@echo "Game Hub 部署命令："
	@echo ""
	@echo "   make deploy DOCKER_USER=<用户名>  一键构建 + 推送到 Docker Hub"
	@echo "   make build                        构建 Docker 镜像"
	@echo "   make run                          在本地运行容器 (端口 $(CONTAINER_PORT))"
	@echo "   make stop                         停止并删除容器"
	@echo "   make start                        构建并运行"
	@echo "   make push                         推送镜像到 Docker Hub"
	@echo "   make login                        登录 Docker Hub"
	@echo "   make git-init                     初始化 Git 仓库"
	@echo "   make clean                        清理容器和镜像"
	@echo ""
	@echo "示例: make deploy DOCKER_USER=gz"

build:
	docker build -t $(DOCKER_USER)/$(IMAGE_NAME):$(VERSION) .
	@echo "镜像构建完成: $(DOCKER_USER)/$(IMAGE_NAME):$(VERSION)"

run:
	docker run -d -p $(CONTAINER_PORT):80 --name game-hub --restart unless-stopped $(DOCKER_USER)/$(IMAGE_NAME):$(VERSION)
	@echo "容器已启动 -> http://localhost:$(CONTAINER_PORT)"

stop:
	-docker stop game-hub 2>/dev/null
	-docker rm game-hub 2>/dev/null
	@echo "容器已停止"

start: build run

login:
	docker login

push:
	docker push $(DOCKER_USER)/$(IMAGE_NAME):$(VERSION)
	@echo "镜像已推送: $(DOCKER_USER)/$(IMAGE_NAME):$(VERSION)"

deploy: build push

git-init:
	git init
	git add .
	git commit -m "Initial commit: Game Hub"

clean: stop
	-docker rmi $(DOCKER_USER)/$(IMAGE_NAME):$(VERSION) 2>/dev/null
	@echo "已清理"

all: deploy
