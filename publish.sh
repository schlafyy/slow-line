#!/bin/sh
# Publishes the app to GitHub Pages: creates the public repo schlafyy/slow-line, pushes, turns on Pages.
# Later updates: commit, then `git push` (Pages redeploys by itself).
set -e
cd "$(dirname "$0")"
GH="/c/Program Files/GitHub CLI/gh.exe"
"$GH" auth setup-git
"$GH" repo create slow-line --public --description "Five-minute chapters from Wikipedia's best articles, one station at a time." --source . --remote origin --push
"$GH" api -X POST repos/schlafyy/slow-line/pages -f "source[branch]=main" -f "source[path]=/" --jq '"Pages turned on: " + .html_url'
echo "The site is usually live 1-2 minutes after this."
