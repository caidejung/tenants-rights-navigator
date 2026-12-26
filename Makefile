UV ?= uv
PY := .venv/bin

.PHONY: setup migrate load api web check e2e format

setup:
	$(UV) sync --frozen
	npm ci --prefix web --no-audit

migrate:
	$(PY)/alembic upgrade head

load: migrate
	$(PY)/python -m navigator.catalog
	$(PY)/python -m navigator.locations --activate
	$(PY)/python -m navigator.municipal
	$(PY)/python -m navigator.postal

api:
	$(PY)/uvicorn navigator.api:app --host 127.0.0.1 --port 8000 --no-access-log

web:
	npm run dev --prefix web

check:
	$(PY)/ruff check navigator migrations tests
	$(PY)/ruff format --check navigator migrations tests
	$(PY)/mypy
	$(PY)/alembic check
	$(PY)/pytest -q
	npm run lint --prefix web
	npm test --prefix web
	npm run build --prefix web

e2e:
	npm run e2e --prefix web

format:
	$(PY)/ruff format navigator migrations tests
	npm run format --prefix web

.PHONY: serve sources monitor

serve:
	npm run build --prefix web
	$(PY)/uvicorn navigator.site:create --factory --host 127.0.0.1 --port 8080 --no-access-log

sources:
	$(PY)/python -m navigator.monitor

monitor:
	$(PY)/python -m navigator.monitor --daily

.PHONY: release-check
release-check: check
	$(PY)/python tools/release_check.py

.PHONY: engines
engines:
	npm run build --prefix web
	$(PY)/python tools/release_check.py --browsers

.PHONY: recovery-check
recovery-check:
	sh tools/recovery.sh
