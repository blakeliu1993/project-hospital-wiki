# 部署指南

《医院计划》中文 Wiki 的自动部署方案：**GitHub push → 自动构建 → rsync 发布到服务器**。

服务器只需 Nginx 托管静态文件，无需数据库、无需 Node.js。2核8G 绰绰有余。

## 架构

```
你 push 到 GitHub master
        │
        ▼
GitHub Actions 自动构建 (npm ci → npm run build → dist/)
        │  rsync over SSH
        ▼
服务器 (Ubuntu 22.04)
   Nginx 托管 /var/www/hospital-wiki/current → releases/<时间戳-版本>/
        │
        ▼
访客访问 https://你的域名  (Let's Encrypt 自动续期)
```

**亮点**
- push 即部署，全自动
- 每次发布生成独立 release 目录，软链接原子切换 → **零停机 + 可一键回滚**
- 自动保留最近 5 个版本
- 服务器零开发依赖（仅 Nginx），最轻最安全

## 前置条件

- 一台 Ubuntu 22.04 服务器（2核8G 或更小都行），有 root 访问权限
- 一个指向服务器的域名（A 记录）
- GitHub 仓库（就是本项目）

## 快速开始（TL;DR）

```bash
# ── 本地 ──────────────────────────────────────────
# 1. 生成部署专用密钥
ssh-keygen -t ed25519 -C "hospital-wiki-deploy" -f ~/.ssh/hospital_wiki_deploy -N ""
scp ~/.ssh/hospital_wiki_deploy.pub root@<服务器IP>:/tmp/

# ── 服务器 ────────────────────────────────────────
# 2. 把仓库的 deploy 脚本传上来（或先 git clone），然后一键初始化
sudo bash server-setup.sh wiki.example.com /tmp/hospital_wiki_deploy.pub

# 如果当时 DNS 还没生效，之后补一步：
sudo bash enable-https.sh wiki.example.com

# ── GitHub ────────────────────────────────────────
# 3. 在仓库 Settings → Secrets and variables → Actions 添加 4 个 Secret
#    DEPLOY_SSH_KEY = 私钥内容 (cat ~/.ssh/hospital_wiki_deploy)
#    DEPLOY_HOST    = 服务器 IP 或域名
#    DEPLOY_USER    = deploy
#    DEPLOY_PATH    = /var/www/hospital-wiki

# 4. push 到 master，或去 Actions 页面手动 Run workflow
git push origin master
```

---

## 详细步骤

### 步骤 1：生成部署密钥（本地）

部署密钥是 GitHub Actions 登录服务器的凭据，**独立于你个人的 SSH key**。

```bash
ssh-keygen -t ed25519 -C "hospital-wiki-deploy" -f ~/.ssh/hospital_wiki_deploy -N ""
```

生成两个文件：
- `~/.ssh/hospital_wiki_deploy` — **私钥**（填进 GitHub Secret）
- `~/.ssh/hospital_wiki_deploy.pub` — 公钥（装到服务器）

把公钥传到服务器：

```bash
scp ~/.ssh/hospital_wiki_deploy.pub root@<服务器IP>:/tmp/
```

### 步骤 2：服务器初始化（服务器上）

先把本仓库的 `deploy/` 脚本放到服务器（`git clone` 或 `scp` 整个目录都行），然后：

```bash
sudo bash server-setup.sh wiki.example.com /tmp/hospital_wiki_deploy.pub
```

脚本会自动完成：
1. 安装 Nginx / Certbot / rsync / ufw
2. 创建 `deploy` 用户（无 sudo，仅可写站点目录）
3. 装入 SSH 公钥
4. 创建 `/var/www/hospital-wiki`（含 `releases/` 和 `current` 软链接）
5. 写入并启用 Nginx 配置（gzip、安全头、静态缓存）
6. 配置防火墙（放行 22 / 80 / 443）
7. 如果 DNS 已指向本机，自动申请 HTTPS 证书

### 步骤 3：配置 DNS

在你的域名服务商添加 A 记录：

| 类型 | 主机 | 值 |
|------|------|----|
| A | wiki（或 @） | `<服务器公网 IP>` |

DNS 生效通常需要几分钟到几十分钟。可用 `dig wiki.example.com` 或 `nslookup` 确认解析到了服务器 IP。

### 步骤 4：启用 HTTPS（如果步骤 2 没自动成功）

DNS 生效后：

```bash
sudo bash enable-https.sh wiki.example.com
```

证书由 Let's Encrypt 免费签发，certbot 已自动配置续期定时任务。可用以下命令验证：

```bash
sudo certbot renew --dry-run
```

### 步骤 5：配置 GitHub Secrets

进入仓库 **Settings → Secrets and variables → Actions → New repository secret**，添加 4 个：

| Secret 名 | 值 | 说明 |
|-----------|----|----|
| `DEPLOY_SSH_KEY` | 私钥全文 | `cat ~/.ssh/hospital_wiki_deploy` 的输出，包含 `-----BEGIN/END...-----` |
| `DEPLOY_HOST` | 服务器 IP 或域名 | 如 `1.2.3.4` 或 `wiki.example.com` |
| `DEPLOY_USER` | `deploy` | 固定值，脚本创建的用户 |
| `DEPLOY_PATH` | `/var/www/hospital-wiki` | 固定值，部署根目录 |

### 步骤 6：触发首次部署

任选其一：
- **push 触发**：`git push origin master`
- **手动触发**：GitHub 仓库 → Actions → Deploy → Run workflow

构建约 1–2 分钟。完成后访问 `https://你的域名` 验证。

---

## 验证

| 检查项 | 命令 / 方法 |
|--------|------------|
| 站点可访问 | 浏览器打开 `https://你的域名` |
| HTTPS 证书有效 | 浏览器地址栏显示🔒 |
| HTTP 自动跳转 HTTPS | 访问 `http://你的域名` 会 301 跳转 |
| 部署日志 | GitHub → Actions → 对应 run |
| 服务器上的版本 | `ls -l /var/www/hospital-wiki/current` |

## 回滚

每次发布保留最近 5 个版本，回滚只需切换软链接：

```bash
# 服务器上，以 deploy 用户
cd /var/www/hospital-wiki
ls -1t releases/          # 查看历史版本
ln -sfn releases/<要回滚的版本> current   # 切回去
```

切换立即生效（Nginx 直接读 `current` 软链接）。

## 文件说明

```
deploy/
├── server-setup.sh    # 服务器一键初始化（Nginx + 用户 + 目录 + 证书）
├── enable-https.sh    # 单独申请/续期 HTTPS 证书
└── README.md          # 本文档

.github/workflows/
└── deploy.yml         # GitHub Actions 自动部署工作流
```

## 常见问题

**Q: `npm ci` 报错说找不到 lock 文件？**
A: 仓库根目录必须有 `package-lock.json`（本项目已有）。如误删，本地跑一次 `npm install` 重新生成并提交。

**Q: Actions 部署步骤报 `Permission denied (publickey)`？**
A: 检查：① `DEPLOY_SSH_KEY` 是否完整粘贴了私钥（含 BEGIN/END 行）；② 公钥是否已加入服务器 `/home/deploy/.ssh/authorized_keys`；③ `DEPLOY_USER` 是否为 `deploy`。

**Q: Actions 报 `Host key verification failed`？**
A: workflow 用了 `StrictHostKeyChecking accept-new`，首次连接会自动信任。如仍失败，确认服务器 22 端口对 GitHub Actions 的 IP 开放（ufw 已放行 OpenSSH）。

**Q: 部署成功了但页面没更新？**
A: 浏览器缓存。Nginx 已对 `index.html` 设 `no-cache`，刷新（Cmd/Ctrl+Shift+R）即可。带 hash 的 `/assets/` 是强缓存，更新会自动换文件名。

**Q: 想在 push 前先测试构建？**
A: 本地 `npm run build` 验证通过再 push。`tsc -b` 类型错误会阻断构建。

**Q: 服务器上的 deploy 用户安全吗？**
A: `deploy` 无 sudo、无密码登录、仅可写 `/var/www/hospital-wiki`。即使密钥泄露，影响范围仅限网站文件。如需进一步加固，可在 `/home/deploy/.ssh/authorized_keys` 前加 `command="..."` 限制只能 rsync（见 `man authorized_keys`）。

**Q: 想换域名 / 加多域名？**
A: 重跑 `server-setup.sh <新域名>` 会生成新 Nginx 站点配置；多证书用 `certbot --nginx -d a.com -d b.com`。

**Q: 想停止自动部署？**
A: 在 GitHub 仓库 Actions 页面禁用 `Deploy` workflow，或删除 `.github/workflows/deploy.yml`。服务器上的站点不受影响。
