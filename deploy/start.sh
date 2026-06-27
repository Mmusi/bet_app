#!/bin/bash
# BIS v5.4 — Local Start Script

echo "🧠 Starting BIS v5.4..."

# Install if needed
if [ ! -d "node_modules" ]; then
  echo "📦 Installing root dependencies..."
  npm install
fi

if [ ! -d "server/node_modules" ]; then
  echo "📦 Installing server dependencies..."
  cd server && npm install && cd ..
fi

if [ ! -d "client/node_modules" ]; then
  echo "📦 Installing client dependencies..."
  cd client && npm install && cd ..
fi

# Start both
echo "🚀 Starting BIS server + client..."
npm run dev
