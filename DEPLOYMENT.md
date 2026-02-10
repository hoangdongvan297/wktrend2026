# TrendzWorld - Production Deployment Guide

Complete step-by-step guide to deploy TrendzWorld to a Google Cloud VPS.

---

## 📋 Prerequisites

- Google Cloud account (or any VPS provider)
- Domain name registered (e.g., trendzworld.com)
- GitHub account
- Basic Linux/SSH knowledge

---

## 🚀 Quick Start

```bash
# On VPS
cd /opt
git clone https://github.com/yourusername/trendzworld.git
cd trendzworld
cp .env.production.example .env.production
nano .env.production  # Edit with your credentials
npm install --production
npm run build
pm2 start ecosystem.config.js --env production
pm2 save
```

---

## 📦 Table of Contents

1. [VPS Setup](#1-vps-setup)
2. [Server Configuration](#2-server-configuration)
3. [Application Deployment](#3-application-deployment)
4. [Nginx Configuration](#4-nginx-configuration)
5. [SSL Certificate](#5-ssl-certificate)
6. [PM2 Process Manager](#6-pm2-process-manager)
7. [Cron Jobs](#7-cron-jobs)
8. [Docker Deployment](#8-docker-deployment-optional)
9. [Monitoring](#9-monitoring)
10. [Troubleshooting](#10-troubleshooting)

---

## 1. VPS Setup

### Create Google Cloud VM

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create new VM instance:
   - **Name:** trendzworld-prod
   - **Region:** us-central1 (or closest to audience)
   - **Machine type:** e2-medium (2 vCPU, 4GB RAM)
   - **Boot disk:** Ubuntu 22.04 LTS, 30GB SSD
   - **Firewall:** Allow HTTP and HTTPS traffic

3. Note the external IP address

### Configure DNS

Point your domain to the VPS:

```
Type: A Record
Name: @
Value: <your-vps-ip>

Type: A Record
Name: www
Value: <your-vps-ip>
```

Wait 5-10 minutes for DNS propagation.

---

## 2. Server Configuration

### SSH into Server

```bash
ssh username@your-vps-ip
```

### Update System

```bash
sudo apt update && sudo apt upgrade -y
```

### Install Node.js 20

```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
node --version  # Should show v20.x
```

### Install MongoDB

```bash
# Import MongoDB GPG key
wget -qO - https://www.mongodb.org/static/pgp/server-7.0.asc | sudo apt-key add -

# Add MongoDB repository
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list

# Install MongoDB
sudo apt update
sudo apt install -y mongodb-org

# Start MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod
sudo systemctl status mongod
```

### Install Redis

```bash
sudo apt install redis-server -y
sudo systemctl start redis-server
sudo systemctl enable redis-server
redis-cli ping  # Should return "PONG"
```

### Install PM2

```bash
sudo npm install -g pm2
```

### Install Nginx

```bash
sudo apt install nginx -y
sudo systemctl start nginx
sudo systemctl enable nginx
```

### Install Certbot (Let's Encrypt)

```bash
sudo apt install certbot python3-certbot-nginx -y
```

### Configure Firewall

```bash
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw enable
sudo ufw status
```

---

## 3. Application Deployment

### Clone Repository

```bash
cd /opt
sudo git clone https://github.com/yourusername/trendzworld.git
cd trendzworld
sudo chown -R $USER:$USER /opt/trendzworld
```

### Configure Environment

```bash
cp .env.production.example .env.production
nano .env.production
```

**Required changes:**
- `ADMIN_USERNAME` - Your admin username
- `ADMIN_PASSWORD` - Strong password
- `YOUTUBE_API_KEY_1` - Your YouTube API key
- `OPENAI_API_KEY` - Your OpenAI API key
- `ANTHROPIC_API_KEY` - Your Anthropic API key
- `XAI_API_KEY` - Your xAI API key
- `NEXT_PUBLIC_SITE_URL` - Your domain (https://trendzworld.com)

### Install Dependencies

```bash
npm install --production
```

### Build Application

```bash
npm run build
```

This will create `.next` folder with optimized production build.

### Create Log Directory

```bash
sudo mkdir -p /var/log/trendzworld
sudo chown -R $USER:$USER /var/log/trendzworld
```

---

## 4. Nginx Configuration

### Copy Nginx Config

```bash
sudo cp nginx.conf /etc/nginx/sites-available/trendzworld
```

### Edit Config (Update Domain)

```bash
sudo nano /etc/nginx/sites-available/trendzworld
```

Replace `trendzworld.com` with your actual domain.

### Enable Site

```bash
sudo ln -s /etc/nginx/sites-available/trendzworld /etc/nginx/sites-enabled/
sudo rm /etc/nginx/sites-enabled/default  # Remove default site
```

### Test Configuration

```bash
sudo nginx -t
```

Expected output:
```
nginx: configuration file /etc/nginx/nginx.conf test is successful
```

### Reload Nginx

```bash
sudo systemctl reload nginx
```

---

## 5. SSL Certificate

### Obtain Certificate

```bash
sudo certbot --nginx -d trendzworld.com -d www.trendzworld.com
```

Follow prompts:
- Enter email address
- Agree to terms
- Choose whether to redirect HTTP to HTTPS (recommended: Yes)

### Test Auto-Renewal

```bash
sudo certbot renew --dry-run
```

Certificate will auto-renew via cron job at `/etc/cron.d/certbot`.

---

## 6. PM2 Process Manager

### Start Application

```bash
pm2 start ecosystem.config.js --env production
```

### Save PM2 Process List

```bash
pm2 save
```

### Setup Startup Script

```bash
pm2 startup systemd
```

Copy and run the command it outputs (starts with `sudo env PATH=...`).

### Verify Application

```bash
pm2 list
pm2 logs trendzworld
```

Visit `https://your-domain.com` - should see TrendzWorld homepage!

---

## 7. Cron Jobs

### Setup Cron

```bash
crontab -e
```

Add these jobs:

```cron
# Fetch trending videos every 15 minutes
*/15 * * * * cd /opt/trendzworld && npm run fetch:trending >> /var/log/trendzworld/cron.log 2>&1

# Update velocity scores hourly
0 * * * * cd /opt/trendzworld && npm run update:velocity >> /var/log/trendzworld/cron.log 2>&1

# Generate AI articles every 6 hours
0 */6 * * * cd /opt/trendzworld && npm run generate:article >> /var/log/trendzworld/cron.log 2>&1

# Warm cache every 30 minutes
*/30 * * * * cd /opt/trendzworld && npm run warm:cache >> /var/log/trendzworld/cron.log 2>&1

# Backup MongoDB daily at 2 AM
0 2 * * * mongodump --uri="mongodb://localhost:27017/trendzworld" --out="/backups/mongodb/$(date +\%Y\%m\%d_\%H\%M\%S)" >> /var/log/trendzworld/backup.log 2>&1
```

**Note:** Create corresponding npm scripts in `package.json` for these tasks.

---

## 8. Docker Deployment (Optional)

If you prefer Docker:

### Install Docker

```bash
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh
sudo usermod -aG docker $USER
```

Log out and back in for group changes to take effect.

### Install Docker Compose

```bash
sudo apt install docker-compose -y
```

### Deploy with Docker

```bash
cd /opt/trendzworld
cp .env.production.example .env.production
nano .env.production  # Edit credentials

docker-compose up -d
docker-compose ps
docker-compose logs -f app
```

### Access Logs

```bash
docker-compose logs app
docker-compose logs mongodb
docker-compose logs redis
```

---

## 9. Monitoring

### PM2 Monitoring

```bash
# List processes
pm2 list

# Monitor resources
pm2 monit

# View logs
pm2 logs trendzworld

# View specific logs
pm2 logs trendzworld --err  # Error logs only
pm2 logs trendzworld --out  # Output logs only
```

### Nginx Logs

```bash
# Access logs
sudo tail -f /var/log/nginx/trendzworld-access.log

# Error logs
sudo tail -f /var/log/nginx/trendzworld-error.log
```

### Application Logs

```bash
tail -f /var/log/trendzworld/error.log
tail -f /var/log/trendzworld/out.log
tail -f /var/log/trendzworld/cron.log
```

### MongoDB Status

```bash
sudo systemctl status mongod
mongosh  # MongoDB shell
```

### Redis Status

```bash
sudo systemctl status redis-server
redis-cli ping
redis-cli info
```

---

## 10. Troubleshooting

### Application Won't Start

**Check PM2 logs:**
```bash
pm2 logs trendzworld --err
```

**Common issues:**
- Missing environment variables (check `.env.production`)
- Build failed (run `npm run build` manually)
- Port 3000 already in use (change in `ecosystem.config.js`)

### 502 Bad Gateway

**Nginx can't connect to app:**
```bash
# Check if app is running
pm2 list

# Check Nginx logs
sudo tail /var/log/nginx/trendzworld-error.log

# Restart services
pm2 restart trendzworld
sudo systemctl reload nginx
```

### SSL Certificate Issues

**Re-obtain certificate:**
```bash
sudo certbot --nginx -d trendzworld.com -d www.trendzworld.com --force-renewal
```

### Database Connection Errors

**Check MongoDB:**
```bash
sudo systemctl status mongod
sudo systemctl restart mongod
```

**Check Redis:**
```bash
sudo systemctl status redis-server
sudo systemctl restart redis-server
```

### Site is Slow

**Check server resources:**
```bash
htop  # Install with: sudo apt install htop
df -h  # Disk usage
free -m  # Memory usage
```

**Clear cache:**
```bash
redis-cli FLUSHALL
```

**Restart application:**
```bash
pm2 restart trendzworld
```

---

## 🔄 Updates & Maintenance

### Deploying Updates

```bash
cd /opt/trendzworld
git pull origin main
npm install --production
npm run build
pm2 restart trendzworld
```

### Database Backups

**Manual backup:**
```bash
mongodump --uri="mongodb://localhost:27017/trendzworld" --out="/backups/mongodb/manual_$(date +%Y%m%d)"
```

**Restore from backup:**
```bash
mongorestore --uri="mongodb://localhost:27017/trendzworld" /backups/mongodb/20240201_120000/trendzworld
```

### Log Rotation

Create `/etc/logrotate.d/trendzworld`:

```
/var/log/trendzworld/*.log {
    daily
    rotate 7
    compress
    delaycompress
    notifempty
    create 0644 www-data www-data
    sharedscripts
    postrotate
        pm2 reloadLogs
    endscript
}
```

---

## ✅ Post-Deployment Checklist

- [ ] Application accessible via HTTPS
- [ ] SSL certificate valid (green padlock)
- [ ] Admin login works
- [ ] All pages load correctly
- [ ] Blog articles render
- [ ] Sitemap accessible (`/sitemap.xml`)
- [ ] Robots.txt accessible (`/robots.txt`)
- [ ] Structured data present (view page source)
- [ ] MongoDB connected (check logs)
- [ ] Redis connected (check logs)
- [ ] PM2 running and saved
- [ ] Nginx reverse proxy working
- [ ] Firewall configured
- [ ] Cron jobs scheduled
- [ ] Backups configured

---

## 🎯 Performance Optimization

### Enable HTTP/2

Already enabled in nginx.conf (`http2` directive).

### Enable Brotli Compression (Optional)

```bash
sudo apt install nginx-module-brotli -y
```

Add to nginx.conf:
```nginx
brotli on;
brotli_comp_level 6;
brotli_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;
```

### Database Indexing

Create indexes for better query performance:

```javascript
// MongoDB shell
use trendzworld

db.videos.createIndex({ videoId: 1 })
db.videos.createIndex({ region: 1, publishedAt: -1 })
db.videos.createIndex({ velocity: -1 })
db.articles.createIndex({ slug: 1 }, { unique: true })
db.articles.createIndex({ publishedAt: -1 })
```

---

## 📞 Support

For issues or questions:
- Check logs: `pm2 logs trendzworld`
- Review this guide
- Check GitHub issues
- Contact: support@trendzworld.com

---

**✅ Deployment Complete!**

Your TrendzWorld platform is now live at `https://trendzworld.com`
