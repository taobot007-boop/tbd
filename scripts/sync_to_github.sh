#!/bin/bash
# TBD GitHub 同步脚本

set -e

# 加载环境变量
if [ -f .env ]; then
    export $(cat .env | grep -v '^#' | xargs)
fi

# 检查是否配置了 GitHub token
if [ -z "$GITHUB_TOKEN" ]; then
    echo "❌ 错误: GITHUB_TOKEN 未配置"
    echo "请在 .env 文件中设置 GITHUB_TOKEN"
    exit 1
fi

# 获取提交信息（可选参数）
COMMIT_MESSAGE="${1:-Auto-sync by TBD}"

# 显示当前状态
echo "📊 Git 状态："
git status --short

# 添加所有更改
echo "➕ 添加更改..."
git add .

# 检查是否有更改
if git diff --staged --quiet; then
    echo "✅ 没有需要提交的更改"
    exit 0
fi

# 提交更改
echo "💾 提交更改..."
git commit -m "$COMMIT_MESSAGE"

# 推送到 GitHub（使用 token）
echo "🚀 推送到 GitHub..."
git push https://${GITHUB_TOKEN}@github.com/${GITHUB_USERNAME}/${GITHUB_REPO}.git main

echo "✅ 同步完成！"
