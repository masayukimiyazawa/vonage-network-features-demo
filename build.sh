#!/bin/bash
set -e

echo "Installing dependencies..."
npm install --include=dev

if [ -n "$VITE_PIN_CODE" ]; then
  echo "VITE_PIN_CODE=$VITE_PIN_CODE" > .env
  echo "Wrote .env with VITE_PIN_CODE"
fi

echo "Building frontend..."
npx vite build

echo "Build complete!"
