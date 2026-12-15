#!/bin/bash
# runs ON the feed server (as root): pull the latest code and re-run the installer
export HOME=/root
git -c safe.directory=/opt/qft -C /opt/qft fetch -q --depth 1 origin main && git -c safe.directory=/opt/qft -C /opt/qft reset -q --hard FETCH_HEAD
bash /opt/qft/feed-node/bootstrap.sh > /var/log/qft-fix.log 2>&1; tail -3 /var/log/qft-fix.log
systemctl is-active qft-feed caddy qft-update.timer
