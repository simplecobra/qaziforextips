#!/bin/bash
# One-time setup of the QFT Feed on a fresh Oracle Cloud Ubuntu VM (run as root by cloud-init).
# Installs Node.js + Caddy (HTTPS), opens ports 80/443, runs the relay as a service and keeps it updated from GitHub.
set -euxo pipefail
exec > >(tee -a /var/log/qft-bootstrap.log) 2>&1
export DEBIAN_FRONTEND=noninteractive HOME=${HOME:-/root}
apt-get update -y
apt-get install -y ca-certificates curl git iptables-persistent
if ! command -v node >/dev/null || ! node -v | grep -q '^v22'; then curl -fsSL https://deb.nodesource.com/setup_22.x | bash -; apt-get install -y nodejs; fi
ARCH=$(dpkg --print-architecture)
[ -x /usr/local/bin/caddy ] || { curl -fsSL "https://caddyserver.com/api/download?os=linux&arch=${ARCH}" -o /tmp/caddy && install -m 755 /tmp/caddy /usr/local/bin/caddy; }
id qft >/dev/null 2>&1 || useradd --system --home /var/lib/qft-feed --shell /usr/sbin/nologin qft
id caddy >/dev/null 2>&1 || useradd --system --home /var/lib/caddy --shell /usr/sbin/nologin caddy
mkdir -p /var/lib/qft-feed /etc/qft-feed /var/lib/caddy /etc/caddy; chown qft:qft /var/lib/qft-feed /etc/qft-feed; chown caddy:caddy /var/lib/caddy
# code: only the two folders we need
if [ ! -d /opt/qft/.git ]; then
  git clone --filter=blob:none --no-checkout --depth 1 https://github.com/simplecobra/qaziforextips.git /opt/qft
  git -c safe.directory=/opt/qft -C /opt/qft sparse-checkout set feed-node feed-worker/src; git -c safe.directory=/opt/qft -C /opt/qft checkout main
fi
cd /opt/qft/feed-node && npm ci --omit=dev --no-audit --no-fund || npm i --omit=dev --no-audit --no-fund
sh /opt/qft/feed-node/build.sh; chown -R qft:qft /opt/qft
# firewall (Oracle Ubuntu images reject everything but SSH by default)
for p in 80 443; do iptables -C INPUT -p tcp --dport $p -j ACCEPT 2>/dev/null || iptables -I INPUT 5 -p tcp -m state --state NEW --dport $p -j ACCEPT; done
netfilter-persistent save || true
IP=$(curl -fsS https://api.ipify.org); HOSTN="${IP//./-}.sslip.io"; echo "$HOSTN" > /etc/qft-feed/host
cat > /etc/caddy/Caddyfile <<CF
{
	admin off
}
${HOSTN}, feed.qaziforextips.com {
	@zip not path /sse* /ws*
	encode @zip zstd gzip
	reverse_proxy 127.0.0.1:8787 {
		flush_interval -1
	}
}
CF
cat > /etc/systemd/system/caddy.service <<'U'
[Unit]
Description=Caddy (HTTPS for QFT Feed)
After=network-online.target
Wants=network-online.target
[Service]
User=caddy
Group=caddy
ExecStart=/usr/local/bin/caddy run --config /etc/caddy/Caddyfile --adapter caddyfile
Restart=always
RestartSec=3
Environment=XDG_DATA_HOME=/var/lib/caddy XDG_CONFIG_HOME=/var/lib/caddy
AmbientCapabilities=CAP_NET_BIND_SERVICE
LimitNOFILE=1048576
[Install]
WantedBy=multi-user.target
U
cat > /etc/systemd/system/qft-feed.service <<'U'
[Unit]
Description=QFT Feed relay (cTrader -> qaziforextips.com charts)
After=network-online.target
Wants=network-online.target
[Service]
User=qft
Group=qft
WorkingDirectory=/opt/qft/feed-node
ExecStartPre=/bin/sh -c 'echo QFT_BUILD=$(git -C /opt/qft rev-parse --short HEAD) > /run/qft-build.env || true'
EnvironmentFile=-/run/qft-build.env
ExecStart=/usr/bin/node server.mjs
Restart=always
RestartSec=2
LimitNOFILE=1048576
[Install]
WantedBy=multi-user.target
U
sed -i 's#^ExecStartPre=.*#ExecStartPre=+/bin/sh -c "echo QFT_BUILD=$$(git -c safe.directory=/opt/qft -C /opt/qft rev-parse --short HEAD) > /run/qft-build.env"#' /etc/systemd/system/qft-feed.service
# self-update from GitHub every 2 minutes (only feed-node / feed-worker/src changes restart the relay)
cat > /usr/local/bin/qft-update <<'S'
#!/bin/sh
export HOME=/root
G="git -c safe.directory=/opt/qft -C /opt/qft"
old=$($G rev-parse HEAD) || exit 0; $G fetch -q --depth 1 origin main || exit 0; new=$($G rev-parse FETCH_HEAD)
[ "$old" = "$new" ] && exit 0
chg=$($G diff --name-only "$old" "$new" -- feed-node feed-worker/src | wc -l)
boot=$($G diff --name-only "$old" "$new" -- feed-node/bootstrap.sh | wc -l)
$G reset -q --hard FETCH_HEAD
if [ "$boot" -gt 0 ]; then bash /opt/qft/feed-node/bootstrap.sh; exit 0; fi
if [ "$chg" -gt 0 ]; then cd /opt/qft/feed-node && (npm ci --omit=dev --no-audit --no-fund || npm i --omit=dev --no-audit --no-fund) && sh build.sh && chown -R qft:qft /opt/qft && systemctl restart qft-feed; fi
S
chmod +x /usr/local/bin/qft-update
cat > /etc/systemd/system/qft-update.service <<'U'
[Unit]
Description=QFT Feed self-update
[Service]
Type=oneshot
ExecStart=/usr/local/bin/qft-update
U
cat > /etc/systemd/system/qft-update.timer <<'U'
[Unit]
Description=QFT Feed self-update every 2 minutes
[Timer]
OnBootSec=60
OnUnitActiveSec=120
[Install]
WantedBy=timers.target
U
systemctl daemon-reload
systemctl enable --now qft-feed caddy qft-update.timer
systemctl restart qft-feed caddy
echo "QFT bootstrap done: https://${HOSTN}"
