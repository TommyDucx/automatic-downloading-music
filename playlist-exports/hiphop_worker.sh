#!/bin/bash
# 用法: hiphop_worker.sh <list-name> <staging-subdir>
cd "/Users/tommydu/Documents/automatic downloading music"
N=/Users/tommydu/.workbuddy/binaries/node/versions/22.22.2-6/bin/node
LOG="/Users/tommydu/Documents/automatic downloading music/playlist-exports"
env -u http_proxy -u https_proxy -u all_proxy -u HTTP_PROXY -u HTTPS_PROXY -u ALL_PROXY \
  "$N" kugou-v5-dl.js "$LOG/$1.json" "downloads/hiphop-staging/$2" >> "$LOG/hiphop-$2.log" 2>&1
echo "[$(date '+%H:%M')] $2 done"
