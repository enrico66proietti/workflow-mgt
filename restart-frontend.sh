#!/bin/bash

echo "Stopping any running processes..."
pkill -f "react-scripts start" || true
pkill -f "node.*frontend" || true

echo "Waiting for processes to stop..."
sleep 2

echo "Clearing cache..."
rm -rf frontend/node_modules/.cache 2>/dev/null || true
rm -rf frontend/build 2>/dev/null || true

echo "Starting frontend dev server..."
cd frontend
npm start
