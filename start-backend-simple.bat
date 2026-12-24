@echo off
echo 🚀 Starting ElderCare Backend Server...
echo.
echo 📍 Server will run on: http://localhost:3000
echo 🔍 Health check: http://localhost:3000/health
echo 🛑 Press Ctrl+C to stop the server
echo.

cd backend
node server.js