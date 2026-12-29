#!/bin/zsh
cd "$(dirname "$0")" || exit 1
export PATH="$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
umask 077
uv run --offline --no-project --python 3.12 --with pyswisseph==2.10.3.2 python -B astro-dialogue/scripts/interactive.py
read -r "?按回车结束。"

