# Membuat repo Git + commit per milestone. Jalankan dari folder proyek:  .\scripts\git-init.ps1
# Pastikan sudah:  git config --global user.name "Nama"  dan  user.email "email"
git init -b main
git add .gitignore README.md docs
git commit -m "docs: rancangan sistem, ERD, dan checklist (Milestone 01)"
git add frontend/package.json frontend/vite.config.ts frontend/tsconfig.json frontend/index.html frontend/tailwind.config.js frontend/postcss.config.js frontend/.env.example frontend/.gitignore Makefile setup.ps1 scripts
git commit -m "chore: inisialisasi proyek dengan Vite dan script setup (Milestone 01)"
git add backend
git commit -m "feat: REST API Laravel, JWT, sanitasi data, dokumentasi Postman (Milestone 02)"
git add frontend
git commit -m "feat: frontend React + Vite dengan CRUD, login, dan penanganan error (Milestone 03)"
Write-Host "Selesai. Hubungkan remote:  git remote add origin <URL-repo>;  git push -u origin main"
