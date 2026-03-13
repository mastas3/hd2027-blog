#!/usr/bin/env bash
# publish.sh — Import new content from shared-knowledge and push to trigger Cloudflare Pages rebuild
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"

cd "$PROJECT_DIR"

echo "==> Importing content from ~/.stasclaw/shared-knowledge/..."
npx tsx scripts/import-content.ts --since "${1:-1}"

# Check if there are changes
if git diff --quiet src/content/blog/ 2>/dev/null && git diff --cached --quiet src/content/blog/ 2>/dev/null; then
	# Check for untracked files
	if [ -z "$(git ls-files --others --exclude-standard src/content/blog/)" ]; then
		echo "==> No new content to publish."
		exit 0
	fi
fi

echo "==> Adding new content..."
git add src/content/blog/

echo "==> Committing..."
DATE=$(date +%Y-%m-%d)
git commit -m "content: publish new posts ($DATE)"

echo "==> Pushing to trigger Cloudflare Pages rebuild..."
git push

echo "==> Done! Cloudflare Pages will rebuild automatically."
