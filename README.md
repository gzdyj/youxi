# Game Hub -- 飞机大战 & 扫雷

一个基于 **Nginx Alpine** 容器化部署的静态网页游戏合集，包含两款经典小游戏。

---

## 游戏列表

- **飞机大战** -- airplane.html, 躲避敌机、射击得分
- **扫雷** -- minesweeper.html, 经典扫雷

---

## 一行命令部署

```bash
make deploy DOCKER_USER=smithgz
```

等价于：构建 Docker 镜像, 推送到 Docker Hub。

其他常用命令：

| 命令 | 作用 |
| --- | --- |
| `make start` | 构建 + 本地运行 (localhost:8080) |
| `make build` | 仅构建镜像 |
| `make run` | 仅运行容器 |
| `make stop` | 停止并删除容器 |
| `make push DOCKER_USER=smithgz` | 仅推送镜像 |
| `make login` | 登录 Docker Hub |

### 手动运行

```bash
docker pull smithgz/game-hub:latest
docker run -d -p 8080:80 --name game-hub smithgz/game-hub:latest
```

浏览器打开 http://localhost:8080 即可游玩。

---

## Docker 镜像

- **镜像仓库**: smithgz/game-hub (Docker Hub)
- **基础镜像**: nginx:alpine
- **暴露端口**: 80

---

## 项目结构

./
  index.html          # 首页入口
  style.css           # 全局样式
  script.js           # 全局脚本
  nginx.conf          # Nginx 配置 (gzip + 缓存策略)
  Dockerfile          # Docker 构建文件
  Makefile            # 一行命令部署入口
  docker-compose.yml  # Docker Compose 配置
  .dockerignore       # Docker 构建忽略
  .gitignore          # Git 忽略
  README.md           # 本文档
  airplane.html       # 飞机大战
  airplane.js
  airplane-style.css
  minesweeper.html    # 扫雷
  deploy.bat          # 旧版部署脚本
  deploy.sh           # 旧版部署脚本

---

## 技术栈

- **Web 服务**: Nginx (Alpine)
- **前端**: 原生 HTML + CSS + JavaScript
- **容器化**: Docker / Docker Compose
