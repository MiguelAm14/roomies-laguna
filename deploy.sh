#!/bin/bash
set -e
cd ~/roomies-laguna
git pull origin main
cd ~/roomies-laguna/backend && npm ci && pm2 restart api
cd ~/roomies-laguna/frontend && npm ci && npm run build
sudo rm -rf /usr/share/nginx/html/*
sudo cp -r dist/* /usr/share/nginx/html/
sudo restorecon -Rv /usr/share/nginx/html/
sudo systemctl reload nginx
