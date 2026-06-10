#!/usr/bin/env bash
# Script to initialize a git repo and push to GitHub using the GitHub CLI (`gh`).
# Usage:
#   1) Install Git and GitHub CLI (https://cli.github.com/)
#   2) Run `bash scripts/push_to_github.sh your-repo-name "Your repo description"`
# The script will create a GitHub repo under the authenticated user/org and push the current folder.

set -e
REPO_NAME="$1"
REPO_DESC="$2"
BRANCH=${3:-main}

if [ -z "$REPO_NAME" ]; then
  echo "Usage: $0 <repo-name> [description] [branch]"
  exit 1
fi

if ! command -v git >/dev/null 2>&1; then
  echo "git is not installed. Install git and try again." >&2
  exit 1
fi

if command -v gh >/dev/null 2>&1; then
  echo "Using GitHub CLI to create repo..."
  gh repo create "$REPO_NAME" --public --description "$REPO_DESC" --confirm || true
  REMOTE_URL=$(gh repo view "$REPO_NAME" --json sshUrl -q .sshUrl)
else
  echo "GitHub CLI (gh) not found. Please create a repository manually on GitHub and provide the remote URL." >&2
  read -p "Remote repo URL (e.g. git@github.com:username/${REPO_NAME}.git or https://github.com/username/${REPO_NAME}.git): " REMOTE_URL
fi

echo "Initializing local git repo (if needed)..."
if [ ! -d .git ]; then
  git init
fi

git add .
git commit -m "Initial commit" || echo "No changes to commit"

if [ -z "${REMOTE_URL}" ]; then
  echo "No remote URL provided. Aborting." >&2
  exit 1
fi

if git remote | grep origin >/dev/null 2>&1; then
  git remote set-url origin "$REMOTE_URL"
else
  git remote add origin "$REMOTE_URL"
fi

git branch -M "$BRANCH"
git push -u origin "$BRANCH"

echo "Pushed to ${REMOTE_URL} on branch ${BRANCH}."
echo "Now go to Render and connect this GitHub repository to deploy the backend." 
