# EventKita - script runner (Linux/macOS/WSL). Di Windows gunakan setup.ps1.
.PHONY: setup setup-backend setup-frontend backend frontend fresh build

setup: setup-backend setup-frontend

setup-backend: ## Buat skeleton Laravel, timpa dengan file proyek, migrasi + seed
	@if [ ! -f backend/artisan ]; then \
		composer create-project laravel/laravel .skeleton --prefer-dist --no-interaction && \
		cp -r backend/. .skeleton/ && rm -rf backend && mv .skeleton backend; \
	fi
	@cd backend && [ -f .env ] || cp .env.example .env
	@cd backend && touch database/database.sqlite && php artisan key:generate --ansi && php artisan migrate:fresh --seed --force

setup-frontend:
	cd frontend && npm install

backend: ## API di http://localhost:8000
	cd backend && php artisan serve --port=8000

frontend: ## UI di http://localhost:5173
	cd frontend && npm run dev

fresh:
	cd backend && php artisan migrate:fresh --seed --force

build:
	cd frontend && npm run build
