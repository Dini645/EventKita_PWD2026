#!/usr/bin/env sh
set -e
git init -b main
git add .gitignore README.md docs && git commit -m "docs: rancangan sistem, ERD, dan checklist (Milestone 01)"
git add frontend/package.json frontend/vite.config.ts frontend/tsconfig.json frontend/index.html frontend/tailwind.config.js frontend/postcss.config.js frontend/.env.example frontend/.gitignore Makefile setup.ps1 scripts
git commit -m "chore: inisialisasi proyek dengan Vite dan script setup (Milestone 01)"
git add backend && git commit -m "feat: REST API Laravel, JWT, sanitasi data, dokumentasi Postman (Milestone 02)"
git add frontend && git commit -m "feat: frontend React + Vite dengan CRUD, login, dan penanganan error (Milestone 03)"
echo "Selesai. git remote add origin <URL> && git push -u origin main"
