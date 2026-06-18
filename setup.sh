#!/bin/bash

echo "========================================"
echo "Message Mingle Magic - Setup Script"
echo "========================================"
echo

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "ERROR: Node.js is not installed!"
    echo "Please install Node.js from https://nodejs.org/"
    exit 1
fi

echo "Node.js found! Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "ERROR: Failed to install dependencies!"
    exit 1
fi

echo
echo "Dependencies installed successfully!"
echo
echo "Starting development server..."
echo "The app will be available at: http://localhost:8080"
echo "Press Ctrl+C to stop the server"
echo

npm run dev 