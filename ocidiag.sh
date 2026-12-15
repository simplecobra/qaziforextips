#!/bin/bash
# Cloud Shell: read-only health check of the QFT feed server
ssh -n -o StrictHostKeyChecking=accept-new -o ConnectTimeout=20 ubuntu@129.151.228.240 'systemctl is-active qft-feed caddy qft-update.timer; uptime; free -m | head -2; sudo journalctl -u qft-feed -n 25 --no-pager | cut -c1-200; sudo journalctl -u caddy -n 5 --no-pager | cut -c1-200; sudo tail -5 /var/log/qft-fix.log 2>/dev/null; curl -s -m 5 localhost:8787/__ver'
