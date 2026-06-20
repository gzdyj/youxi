@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion

echo ==========================================
echo 游戏大厅 Docker 镜像构建和推送脚本
echo ==========================================
echo.

REM 检查是否提供了用户名
if "%1"=="" (
    set /p DOCKER_USERNAME=请输入你的 Docker Hub 用户名:
) else (
    set DOCKER_USERNAME=%1
)

echo.
echo 使用 Docker Hub 用户名: %DOCKER_USERNAME%
echo.

REM 检查 Docker 是否运行
docker info >nul 2>&1
if errorlevel 1 (
    echo 错误: Docker 未运行，请先启动 Docker Desktop
    pause
    exit /b 1
)

echo ✓ Docker 正在运行
echo.

REM 构建 Docker 镜像
echo 正在构建 Docker 镜像...
docker build -t %DOCKER_USERNAME%/game-hub:latest .
for /f "tokens=1-3 delims=/- " %%a in ('date /t') do (set builddate=%%c%%a%%b)
for /f "tokens=1-2 delims=: " %%a in ('time /t') do (set buildtime=%%a%%b)
docker tag %DOCKER_USERNAME%/game-hub:latest %DOCKER_USERNAME%/game-hub:%builddate%-%buildtime%
echo ✓ 镜像构建完成
echo.

REM 登录 Docker Hub
echo 正在登录 Docker Hub...
docker login
if errorlevel 1 (
    echo 错误: Docker Hub 登录失败
    pause
    exit /b 1
)
echo ✓ 登录成功
echo.

REM 推送镜像到 Docker Hub
echo 正在推送镜像到 Docker Hub...
docker push %DOCKER_USERNAME%/game-hub:latest
docker push %DOCKER_USERNAME%/game-hub:%builddate%-%buildtime%
echo ✓ 镜像推送完成
echo.

echo ==========================================
echo 部署完成！
echo ==========================================
echo.
echo 镜像信息:
echo   名称: %DOCKER_USERNAME%/game-hub
echo   标签: latest, %builddate%-%buildtime%
echo.
echo 拉取和运行:
echo   docker pull %DOCKER_USERNAME%/game-hub:latest
echo   docker run -d -p 8080:80 --name game-hub %DOCKER_USERNAME%/game-hub:latest
echo.
echo 或使用 docker-compose:
echo   docker-compose up -d
echo.
pause
