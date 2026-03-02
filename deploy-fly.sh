#!/usr/bin/env bash
set -euo pipefail

if ! command -v fly >/dev/null 2>&1; then
  echo "flyctl not found. Install from https://fly.io/docs/hands-on/install-flyctl/"
  exit 1
fi

echo "Launching Fly app (interactive). If app exists, run 'fly deploy' instead."
fly launch --name online-tic-tac-toe --no-deploy

echo "Deploying to Fly..."
fly deploy

echo "Deployment complete. Use 'fly open' to view the app."
