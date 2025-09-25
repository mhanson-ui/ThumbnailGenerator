#!/bin/bash

# Fubo Thumbnail Style Generator v2.0 - Setup Script
# This script sets up the project for local development

echo "🚀 Setting up Fubo Thumbnail Style Generator v2.0..."
echo "=================================================="

# Check if Python 3 is installed
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 is not installed. Please install Python 3 first."
    echo "   Visit: https://www.python.org/downloads/"
    exit 1
fi

# Check if pip is installed
if ! command -v pip3 &> /dev/null; then
    echo "❌ pip3 is not installed. Please install pip3 first."
    exit 1
fi

echo "✅ Python 3 and pip3 are installed"

# Install required Python packages
echo "📦 Installing required Python packages..."
pip3 install flask flask-cors python-dotenv google-generativeai pillow

if [ $? -eq 0 ]; then
    echo "✅ Python packages installed successfully"
else
    echo "❌ Failed to install Python packages"
    exit 1
fi

# Check if .env file exists
if [ ! -f ".env" ]; then
    echo "⚠️  .env file not found. Creating template..."
    echo "GEMINI_API_KEY=your_api_key_here" > .env
    echo "📝 Please edit .env file and add your Gemini API key"
    echo "   Get your API key from: https://makersuite.google.com/app/apikey"
    echo ""
    echo "Press Enter when you've added your API key..."
    read
fi

# Check if API key is set
if grep -q "your_api_key_here" .env; then
    echo "⚠️  Please add your Gemini API key to the .env file"
    echo "   Edit .env and replace 'your_api_key_here' with your actual API key"
    echo "   Get your API key from: https://makersuite.google.com/app/apikey"
    echo ""
    echo "Press Enter when you've added your API key..."
    read
fi

echo "🎯 Starting the server..."
echo "   The application will open in your browser automatically"
echo "   If it doesn't open, go to: http://localhost:5001"
echo ""

# Start the backend server
cd backend
python3 app.py