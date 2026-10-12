#!/usr/bin/env bash
set -euo pipefail

PROJECT_ROOT="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
cd -- "$PROJECT_ROOT"

if ! command -v node >/dev/null || [ "$(node -p 'process.versions.node.split(".")[0]')" != 22 ]; then
  echo "Instala Node.js 22 (ver .nvmrc) antes de continuar."
  exit 1
fi

npm ci
if [ ! -f .env ]; then
  cp .env.example .env
  echo "Edita .env con tus credenciales antes de iniciar la aplicación."
fi
mkdir -p logs uploads
echo "Entorno preparado. Ejecuta npm run check, npm test y npm run dev."
