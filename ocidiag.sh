#!/bin/bash
# Cloud Shell: read-only health check of the QFT feed server
echo "== from outside"; curl -s -m 10 -o /dev/null -w "https %{http_code} %{time_total}s\n" https://129-151-228-240.sslip.io/__ver; curl -s -m 10 -o /dev/null -w "http %{http_code}\n" http://129.151.228.240/
ssh -n -o StrictHostKeyChecking=accept-new -o ConnectTimeout=20 ubuntu@129.151.228.240 'echo "== services"; systemctl is-active qft-feed caddy qft-update.timer; echo "== listen"; sudo ss -ltnp | grep -E ":80|:443|:8787" | cut -c1-120; echo "== fw"; sudo iptables -S INPUT | head -12; echo "== caddy"; sudo journalctl -u caddy -n 8 --no-pager -o cat | cut -c1-220; echo "== local"; curl -s -m 5 localhost:8787/__ver'
