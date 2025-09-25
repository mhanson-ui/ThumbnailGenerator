@echo off
echo 🚀 Setting up Fubo Thumbnail Style Generator v2.0...
echo ==================================================

REM Check if Python 3 is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Python 3 is not installed. Please install Python 3 first.
    echo    Visit: https://www.python.org/downloads/
    pause
    exit /b 1
)

echo ✅ Python 3 is installed

REM Install required Python packages
echo 📦 Installing required Python packages...
pip install flask flask-cors python-dotenv google-generativeai pillow

if errorlevel 1 (
    echo ❌ Failed to install Python packages
    pause
    exit /b 1
)

echo ✅ Python packages installed successfully

REM Check if .env file exists
if not exist ".env" (
    echo ⚠️  .env file not found. Creating template...
    echo GEMINI_API_KEY=your_api_key_here > .env
    echo 📝 Please edit .env file and add your Gemini API key
    echo    Get your API key from: https://makersuite.google.com/app/apikey
    echo.
    pause
)

REM Check if API key is set
findstr /C:"your_api_key_here" .env >nul
if not errorlevel 1 (
    echo ⚠️  Please add your Gemini API key to the .env file
    echo    Edit .env and replace 'your_api_key_here' with your actual API key
    echo    Get your API key from: https://makersuite.google.com/app/apikey
    echo.
    pause
)

echo 🎯 Starting the server...
echo    The application will be available at: http://localhost:5001
echo    Open index_v2.html in your browser to access the interface
echo.

REM Start the backend server
cd backend
python app.py
