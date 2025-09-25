#!/bin/bash

# Fubo Thumbnail Style Generator v2.0 - Launcher Script
# This script starts the server and opens the browser

echo "🚀 Launching Fubo Thumbnail Style Generator v2.0..."

# Check if server is already running
if lsof -Pi :5001 -sTCP:LISTEN -t >/dev/null ; then
    echo "✅ Server is already running on port 5001"
else
    echo "🎯 Starting the server..."
    cd backend
    python3 app.py &
    SERVER_PID=$!
    echo "✅ Server started with PID: $SERVER_PID"
    
    # Wait a moment for server to start
    sleep 3
fi

# Open the browser
echo "🌐 Opening browser..."
open http://localhost:5001

echo "✅ Application launched successfully!"
echo "   If the browser didn't open, go to: http://localhost:5001"
echo "   Or open index_v2.html directly in your browser"
echo ""
echo "Press Ctrl+C to stop the server when you're done"
