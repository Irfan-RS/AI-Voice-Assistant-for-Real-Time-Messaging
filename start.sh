#!/bin/bash
echo "========================================================="
echo "🌌 Smart Chat - Concurrent Launcher"
echo "========================================================="
echo ""

# Start server in the background
echo "🔌 Starting Express/PostgreSQL Backend Server (Port 5000)..."
cd server && npm start &
SERVER_PID=$!
cd ..

# Function to clean up background processes on exit
cleanup() {
  echo ""
  echo "Stopping backend server (PID $SERVER_PID)..."
  kill $SERVER_PID
  exit
}
trap cleanup EXIT

echo ""
echo "🎨 Starting Vite React Client (Port 8080)..."
npm run dev
