#!/bin/bash
clear
echo "== outside https:"; curl -s -m 10 -o /dev/null -w "%{http_code} %{time_total}s ssl=%{ssl_verify_result}\n" https://129-151-228-240.sslip.io/__ver || echo "curl failed $?"
echo "== dns:"; getent hosts 129-151-228-240.sslip.io
ssh -n -o StrictHostKeyChecking=accept-new -o ConnectTimeout=20 ubuntu@129.151.228.240 'echo "== caddy since 17:23"; sudo journalctl -u caddy --since "17:23" --no-pager -o cat | grep -v reverse_proxy | cut -c1-160 | tail -12'
