#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────
#  Personify — One-Click EC2 Setup Script
#  Tested on Ubuntu 22.04 LTS
# ─────────────────────────────────────────────────────────────
set -euo pipefail

PROJECT="personify"
DB_NAME="personify_db"
DB_USER="personify_user"
DB_PASS="personify_pass_2026"
BACKEND_PORT=5000
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(dirname "$SCRIPT_DIR")"

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  ✦ Personify Setup — Starting..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# 1. System update
echo "[1/7] Updating system packages..."
sudo apt-get update -y && sudo apt-get upgrade -y

# 2. Install Node.js 20.x
echo "[2/7] Installing Node.js 20..."
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# 3. Install MySQL 8
echo "[3/7] Installing MySQL 8..."
sudo apt-get install -y mysql-server
sudo systemctl enable mysql
sudo systemctl start mysql

echo "  → Configuring MySQL database and user..."
sudo mysql -e "CREATE DATABASE IF NOT EXISTS ${DB_NAME};"
sudo mysql -e "CREATE USER IF NOT EXISTS '${DB_USER}'@'localhost' IDENTIFIED BY '${DB_PASS}';"
sudo mysql -e "GRANT ALL PRIVILEGES ON ${DB_NAME}.* TO '${DB_USER}'@'localhost';"
sudo mysql -e "FLUSH PRIVILEGES;"

# 4. Install Nginx & PM2
echo "[4/7] Installing Nginx and PM2..."
sudo apt-get install -y nginx
sudo npm install -g pm2

# 5. Backend setup
echo "[5/7] Setting up backend..."
cd "$ROOT_DIR/backend"
npm ci --omit=dev

cat > .env << EOF
DB_HOST=localhost
DB_PORT=3306
DB_USER=${DB_USER}
DB_PASSWORD=${DB_PASS}
DB_NAME=${DB_NAME}
PORT=${BACKEND_PORT}
NODE_ENV=production
EOF

pm2 delete ${PROJECT}-backend 2>/dev/null || true
pm2 start src/index.js --name "${PROJECT}-backend" --env production
pm2 save
pm2 startup | tail -1 | sudo bash || true

# 6. Frontend build
echo "[6/7] Building React frontend..."
cd "$ROOT_DIR/frontend"
npm ci
npm run build

sudo rm -rf /var/www/${PROJECT}
sudo mkdir -p /var/www/${PROJECT}
sudo cp -r dist/* /var/www/${PROJECT}/

# 7. Nginx config
echo "[7/7] Configuring Nginx..."
sudo cp "$SCRIPT_DIR/personify-nginx.conf" /etc/nginx/sites-available/${PROJECT}
sudo ln -sf /etc/nginx/sites-available/${PROJECT} /etc/nginx/sites-enabled/${PROJECT}
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl restart nginx

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  ✅ Personify is live!"
echo "  🌐 Open http://$(curl -s ifconfig.me) in your browser"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
