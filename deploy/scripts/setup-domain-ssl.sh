#!/usr/bin/env bash
# ==============================================================================
# THE ECOM BUDDY — 1-Command Custom Domain + Free Let's Encrypt HTTPS SSL Setup
# Usage: bash /opt/the-ecom-buddy/deploy/setup-domain-ssl.sh api.theecombuddy.com 9000
# ==============================================================================
set -euo pipefail

DOMAIN="${1:-}"
TARGET_PORT="${2:-9000}"
EMAIL="${3:-admin@theecombuddy.com}"

if [ -z "$DOMAIN" ]; then
  echo "Usage: bash setup-domain-ssl.sh <domain> [port] [email]"
  echo "Example: bash setup-domain-ssl.sh api.theecombuddy.com 9000"
  exit 1
fi

CONF_PATH="/etc/nginx/sites-available/teb-${DOMAIN}"
LINK_PATH="/etc/nginx/sites-enabled/teb-${DOMAIN}"

echo "=== Configuring Nginx HTTPS Reverse Proxy for ${DOMAIN} -> 127.0.0.1:${TARGET_PORT} ==="

cat > "$CONF_PATH" <<EOF
server {
    listen 80;
    listen [::]:80;
    server_name ${DOMAIN};

    client_max_body_size 25M;

    location / {
        proxy_pass http://127.0.0.1:${TARGET_PORT};
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;
        proxy_read_timeout 120s;
    }
}
EOF

ln -sf "$CONF_PATH" "$LINK_PATH"
nginx -t
systemctl reload nginx

echo "=== Provisioning Free Let's Encrypt SSL Certificate for ${DOMAIN} ==="
certbot --nginx -d "$DOMAIN" --non-interactive --agree-tos -m "$EMAIL" --redirect

echo ""
echo "SUCCESS! HTTPS SSL is LIVE at: https://${DOMAIN}/health"
curl -sf "https://${DOMAIN}/health" || true
echo ""

