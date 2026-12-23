# Setup EventKita di Windows (XAMPP). Jalankan dari folder proyek:  .\setup.ps1
$ErrorActionPreference = "Stop"

if (-not (Test-Path "backend\artisan")) {
  Write-Host ">> Membuat skeleton Laravel..."
  composer create-project laravel/laravel .skeleton --prefer-dist --no-interaction
  Copy-Item -Path "backend\*" -Destination ".skeleton" -Recurse -Force   # file proyek menimpa skeleton
  Copy-Item -Path "backend\.env.example" -Destination ".skeleton\.env.example" -Force
  Remove-Item "backend" -Recurse -Force
  Rename-Item ".skeleton" "backend"
}

Push-Location backend
if (-not (Test-Path ".env")) { Copy-Item ".env.example" ".env" }
New-Item -ItemType File -Force "database\database.sqlite" | Out-Null
php artisan key:generate --ansi
php artisan migrate:fresh --seed --force
Pop-Location

Push-Location frontend
npm install
Pop-Location

Write-Host "`nSelesai. Jalankan di 2 terminal:"
Write-Host "  cd backend;  php artisan serve --port=8000"
Write-Host "  cd frontend; npm run dev"
