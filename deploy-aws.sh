#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

PEM_FILE="${PEM_FILE:-$SCRIPT_DIR/zeal2.pem}"
EC2_HOST="${EC2_HOST:-ubuntu@15.252.18.255}"
REMOTE_DIR="${REMOTE_DIR:-/var/www/zealhealing}"
BRANCH="${BRANCH:-main}"

if [[ ! -f "$PEM_FILE" ]]; then
  echo "Error: PEM file not found at $PEM_FILE" >&2
  exit 1
fi

CURRENT_BRANCH="$(git rev-parse --abbrev-ref HEAD)"
if [[ "$CURRENT_BRANCH" != "$BRANCH" ]]; then
  echo "Error: Currently on branch '$CURRENT_BRANCH' (expected '$BRANCH'). Switch branches or set BRANCH=$CURRENT_BRANCH." >&2
  exit 1
fi

if [[ -n "$(git status --porcelain)" ]]; then
  echo "Error: Working tree has uncommitted changes. Commit or stash them before deploying." >&2
  git status --short >&2
  exit 1
fi

echo "==> Checking remote branch origin/$BRANCH..."
git fetch origin "$BRANCH"

LOCAL_SHA="$(git rev-parse HEAD)"
REMOTE_SHA="$(git rev-parse "origin/$BRANCH")"

if [[ "$LOCAL_SHA" != "$REMOTE_SHA" ]]; then
  if git merge-base --is-ancestor "$REMOTE_SHA" "$LOCAL_SHA"; then
    echo "==> Pushing local commits to origin/$BRANCH..."
    git push origin "$BRANCH"
  else
    echo "Error: Local branch has diverged from or is behind origin/$BRANCH. Run 'git pull --rebase' first." >&2
    exit 1
  fi
else
  echo "==> Local $BRANCH is already up to date with origin/$BRANCH."
fi

echo "==> Deploying to $EC2_HOST ($REMOTE_DIR)..."
ssh -i "$PEM_FILE" -o StrictHostKeyChecking=accept-new "$EC2_HOST" bash -s -- "$REMOTE_DIR" "$BRANCH" <<'EOF'
set -euo pipefail
REMOTE_DIR="$1"
BRANCH="$2"

cd "$REMOTE_DIR"
git checkout -- backend/Dockerfile frontend/Dockerfile 2>/dev/null || true
git pull --ff-only origin "$BRANCH"

sudo docker compose up -d --build
sudo docker builder prune -af
sudo docker image prune -f

echo "==> Container status:"
sudo docker compose ps

echo "==> Disk usage:"
df -h /
EOF

echo "==> Verifying live HTTP endpoint..."
curl -fsS -o /dev/null -w "Live site responded with HTTP %{http_code}\n" "http://${EC2_HOST#*@}/"
