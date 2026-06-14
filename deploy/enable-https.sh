#!/usr/bin/env bash
#
# enable-https.sh — 申请 Let's Encrypt HTTPS 证书并配置 HTTP→HTTPS 自动跳转
#
# 用法（以 root 运行，且 DNS 已正确解析到本机）:
#   sudo bash enable-https.sh <域名>
#
set -euo pipefail

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m'

info()  { echo -e "${BLUE}[INFO]${NC} $*"; }
ok()    { echo -e "${GREEN}[ OK ]${NC} $*"; }
error() { echo -e "${RED}[ERROR]${NC} $*" >&2; }

if [[ $# -lt 1 ]]; then
  error "用法: sudo bash $0 <域名>"
  exit 1
fi

DOMAIN="$1"

if [[ $EUID -ne 0 ]]; then
  error "请以 root 运行（加 sudo）"
  exit 1
fi

SERVER_IP="$(curl -s4 --max-time 5 ifconfig.me || echo unknown)"
RESOLVED_IPS="$(getent hosts "$DOMAIN" 2>/dev/null | awk '{print $1}' | sort -u | tr '\n' ' ')"

info "服务器公网 IP: $SERVER_IP"
info "$DOMAIN 解析到: ${RESOLVED_IPS:-（未解析）}"

if [[ -z "$RESOLVED_IPS" ]]; then
  error "$DOMAIN 未解析。请先配置 A 记录: $DOMAIN -> $SERVER_IP"
  exit 1
fi

if [[ "$SERVER_IP" != "unknown" ]] && ! echo "$RESOLVED_IPS" | grep -qw "$SERVER_IP"; then
  error "DNS ($RESOLVED_IPS) 与本机 IP ($SERVER_IP) 不一致"
  error "请检查 DNS 配置，或等待全球 DNS 生效后再试"
  exit 1
fi

info "DNS 正常，开始申请证书..."
certbot --nginx -d "$DOMAIN" \
  --non-interactive \
  --agree-tos \
  --register-unsafely-without-email \
  --redirect

echo ""
ok "HTTPS 已启用！访问 https://$DOMAIN 验证"
ok "证书自动续期已由 certbot 配置（systemd timer）"
info "测试续期流程: sudo certbot renew --dry-run"
