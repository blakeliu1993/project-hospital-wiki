#!/usr/bin/env bash
#
# server-setup.sh — 一键初始化部署环境（Ubuntu 22.04）
# 《医院计划》中文 Wiki 自动部署
#
# 用法（以 root 运行）:
#   sudo bash server-setup.sh <域名> [SSH公钥文件]
#
# 示例:
#   sudo bash server-setup.sh wiki.example.com
#   sudo bash server-setup.sh wiki.example.com /tmp/deploy.pub
#
set -euo pipefail

# ---------- 颜色输出 ----------
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m'

info()  { echo -e "${BLUE}[INFO]${NC} $*"; }
ok()    { echo -e "${GREEN}[ OK ]${NC} $*"; }
warn()  { echo -e "${YELLOW}[WARN]${NC} $*"; }
error() { echo -e "${RED}[ERROR]${NC} $*" >&2; }

# ---------- 参数检查 ----------
if [[ $# -lt 1 ]]; then
  error "用法: sudo bash $0 <域名> [SSH公钥文件]"
  error "示例: sudo bash $0 wiki.example.com"
  exit 1
fi

DOMAIN="$1"
SSH_KEY_FILE="${2:-}"
DEPLOY_USER="deploy"
DEPLOY_HOME="/home/$DEPLOY_USER"
WEB_ROOT="/var/www/hospital-wiki"

# ---------- root 检查 ----------
if [[ $EUID -ne 0 ]]; then
  error "请以 root 运行（加 sudo）"
  exit 1
fi

info "开始为域名 $DOMAIN 初始化部署环境..."

# ---------- 1. 系统更新 + 安装软件 ----------
info "更新软件包并安装 Nginx / Certbot / rsync / ufw..."
export DEBIAN_FRONTEND=noninteractive
apt-get update -qq
apt-get install -y -qq nginx certbot python3-certbot-nginx rsync ufw curl >/dev/null
ok "软件安装完成"

# ---------- 2. 创建部署用户 ----------
if id "$DEPLOY_USER" &>/dev/null; then
  info "部署用户 $DEPLOY_USER 已存在，跳过创建"
else
  info "创建部署用户 $DEPLOY_USER（无 sudo 权限，仅可写站点目录）..."
  useradd -m -s /bin/bash "$DEPLOY_USER"
  ok "用户 $DEPLOY_USER 创建完成"
fi

# ---------- 3. 配置 SSH ----------
info "配置 SSH 访问..."
mkdir -p "$DEPLOY_HOME/.ssh"
chmod 700 "$DEPLOY_HOME/.ssh"
touch "$DEPLOY_HOME/.ssh/authorized_keys"

if [[ -n "$SSH_KEY_FILE" && -f "$SSH_KEY_FILE" ]]; then
  info "添加 SSH 公钥到 authorized_keys..."
  cat "$SSH_KEY_FILE" >> "$DEPLOY_HOME/.ssh/authorized_keys"
  ok "公钥已添加"
else
  warn "未提供 SSH 公钥文件，稍后请手动添加（见末尾提示）"
fi

chmod 600 "$DEPLOY_HOME/.ssh/authorized_keys"
chown -R "$DEPLOY_USER:$DEPLOY_USER" "$DEPLOY_HOME/.ssh"
ok "SSH 目录配置完成"

# ---------- 4. 创建部署目录（软链接式发布，支持原子切换/回滚）----------
info "创建部署目录 $WEB_ROOT ..."
mkdir -p "$WEB_ROOT/releases"
# 初始占位 release，避免 Nginx 首次启动报 404
if [[ ! -e "$WEB_ROOT/current" ]]; then
  mkdir -p "$WEB_ROOT/releases/.init"
  cat > "$WEB_ROOT/releases/.init/index.html" <<EOF
<!doctype html><meta charset="utf-8">
<title>等待首次部署</title>
<style>body{font-family:sans-serif;text-align:center;padding:4rem;color:#666}</style>
<h1>🏥 等待首次部署</h1>
<p>服务器已就绪，请触发 GitHub Actions 完成首次发布。</p>
EOF
  ln -sfn "$WEB_ROOT/releases/.init" "$WEB_ROOT/current"
fi
chown -R "$DEPLOY_USER:$DEPLOY_USER" "$WEB_ROOT"
ok "部署目录就绪（current → releases/.init 占位）"

# ---------- 5. 配置 Nginx ----------
info "写入 Nginx 配置..."
NGINX_CONF="/etc/nginx/sites-available/$DOMAIN"
cat > "$NGINX_CONF" <<EOF
server {
    listen 80;
    listen [::]:80;
    server_name $DOMAIN;

    root $WEB_ROOT/current;
    index index.html;

    # gzip 压缩
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_comp_level 6;
    gzip_types
        text/plain
        text/css
        text/xml
        application/json
        application/javascript
        application/xml+rss
        text/javascript
        image/svg+xml;

    # 安全响应头
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;

    # 主入口：HashRouter 天然兼容；保留 try_files 以备将来切 BrowserRouter
    location / {
        try_files \$uri \$uri/ /index.html;
    }

    # Vite 构建的带 hash 静态资源 —— 强缓存
    location /assets/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # index.html 不缓存，保证发版即时生效
    location = /index.html {
        add_header Cache-Control "no-cache, must-revalidate";
    }

    # Let's Encrypt 证书验证目录
    location ^~ /.well-known/acme-challenge/ {
        root /var/www/html;
        default_type "text/plain";
    }

    # 隐藏点文件
    location ~ /\.(?!well-known) {
        deny all;
    }
}
EOF

ln -sfn "$NGINX_CONF" "/etc/nginx/sites-enabled/$DOMAIN"
rm -f /etc/nginx/sites-enabled/default

nginx -t
systemctl enable nginx >/dev/null
systemctl reload nginx 2>/dev/null || systemctl restart nginx
ok "Nginx 配置完成并已重载"

# ---------- 6. 防火墙 ----------
info "配置防火墙 (ufw)..."
ufw --force reset >/dev/null 2>&1 || true
ufw allow OpenSSH
ufw allow 'Nginx Full'
ufw --force enable >/dev/null
ok "防火墙已启用（放行 22 / 80 / 443）"

# ---------- 7. 尝试自动申请 HTTPS 证书 ----------
SERVER_IP="$(curl -s4 --max-time 5 ifconfig.me || echo unknown)"
info "服务器公网 IP: $SERVER_IP"

HTTPS_DONE=0
if [[ "$SERVER_IP" != "unknown" ]]; then
  RESOLVED_IPS="$(getent hosts "$DOMAIN" 2>/dev/null | awk '{print $1}' | sort -u | tr '\n' ' ')"
  if [[ -n "$RESOLVED_IPS" ]]; then
    info "DNS 解析 $DOMAIN -> ${RESOLVED_IPS}"
    if echo "$RESOLVED_IPS" | grep -qw "$SERVER_IP"; then
      info "DNS 已指向本机，尝试申请 HTTPS 证书..."
      if certbot --nginx -d "$DOMAIN" \
           --non-interactive --agree-tos \
           --register-unsafely-without-email --redirect; then
        ok "HTTPS 已启用，已配置自动跳转 + 自动续期"
        HTTPS_DONE=1
      else
        warn "证书申请失败，DNS 生效后请运行: sudo bash enable-https.sh $DOMAIN"
      fi
    else
      warn "DNS 尚未指向本机（当前解析: $RESOLVED_IPS）"
      warn "请先配置 A 记录: $DOMAIN -> $SERVER_IP"
    fi
  else
    warn "DNS 暂未解析 $DOMAIN"
    warn "请先配置 A 记录: $DOMAIN -> $SERVER_IP"
  fi
fi

# ---------- 完成提示 ----------
echo ""
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}      服务器初始化完成！${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""
echo "接下来按顺序完成剩余步骤："
echo ""
if [[ -z "$SSH_KEY_FILE" ]]; then
echo -e "  ${BLUE}[1]${NC} 在本地生成部署密钥"
echo -e "      ssh-keygen -t ed25519 -C \"hospital-wiki-deploy\" -f ~/.ssh/hospital_wiki_deploy -N \"\""
echo -e "      scp ~/.ssh/hospital_wiki_deploy.pub root@$DOMAIN:/tmp/"
echo -e "      回到这里把公钥装上:"
echo -e "      sudo bash $0 $DOMAIN /tmp/hospital_wiki_deploy.pub"
echo -e "      （或直接: cat /tmp/hospital_wiki_deploy.pub >> $DEPLOY_HOME/.ssh/authorized_keys）"
echo ""
fi
if [[ "$HTTPS_DONE" != "1" ]]; then
echo -e "  ${BLUE}[2]${NC} 配置 DNS 并申请 HTTPS"
echo -e "      A 记录: ${YELLOW}$DOMAIN${NC} -> ${YELLOW}$SERVER_IP${NC}"
echo -e "      生效后运行: sudo bash enable-https.sh $DOMAIN"
echo ""
fi
echo -e "  ${BLUE}[3]${NC} 在 GitHub 仓库 Settings → Secrets and variables → Actions 添加:"
echo -e "      DEPLOY_SSH_KEY = cat ~/.ssh/hospital_wiki_deploy 的私钥内容"
echo -e "      DEPLOY_HOST    = $SERVER_IP   （或 $DOMAIN）"
echo -e "      DEPLOY_USER    = $DEPLOY_USER"
echo -e "      DEPLOY_PATH    = $WEB_ROOT"
echo ""
echo -e "  ${BLUE}[4]${NC} push 到 master 触发部署，或去 Actions 页面手动运行 workflow"
echo ""
echo -e "详细说明见 ${BLUE}deploy/README.md${NC}"
