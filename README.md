# Fubo Thumbnail Style Generator v2.0

A modern AI-powered image styling pipeline for creating professional sports thumbnails with 27+ unique styles.

## 🚀 Quick Start

### Prerequisites
- Python 3.7 or higher
- pip3 (Python package manager)
- Gemini API key (free from Google)

### Installation & Setup

1. **Download the project** (if not already done)
2. **Run the setup script:**
   ```bash
   ./setup.sh
   ```
   
   This script will:
   - Check for Python 3 and pip3
   - Install all required packages
   - Create a `.env` file template
   - Guide you through API key setup
   - Start the server automatically

3. **Get your Gemini API key:**
   - Visit: https://makersuite.google.com/app/apikey
   - Create a new API key (free)
   - Edit the `.env` file and replace `your_api_key_here` with your actual key

4. **Access the application:**
   - The setup script will automatically start the server
   - Open your browser to: http://localhost:5001
   - Or open `index_v2.html` directly in your browser

## 📁 Project Structure

```
GenerativeThumbnails/
├── setup.sh                 # One-click setup script
├── index_v2.html            # Main application interface
├── app_v2.js               # Frontend JavaScript
├── styles_v2.css           # Styling
├── backend/
│   ├── app.py              # Flask server
│   └── .env                # API key configuration
├── image_gen_inputs/       # Team folder structure (200+ teams)
├── team_colors.csv         # Team color database
└── style_references/       # Reference images for each style
```

## 🎯 Features

### ✅ Working Features
- **Modern Dashboard Interface** - Clean, intuitive design
- **27+ AI Styles** - Video game, comic book, painterly, and more
- **Real-time Thumbnails** - See results as they're generated
- **Test All Styles** - Generate all styles at once with progress tracking
- **Individual Downloads** - Download any generated image
- **Full-size Preview** - Click thumbnails to see full-size images
- **Team Color Database** - 200+ teams with official colors
- **2:3 Aspect Ratio** - Optimized for mobile and social media

### ⏳ Coming Soon
- **Bulk Upload** - Upload entire team folders (currently disabled)

## 🎨 Available Styles

1. **Video Game** - Retro gaming aesthetic
2. **Gradient** - Smooth color transitions
3. **Hi-Contrast** - Bold, dramatic contrast
4. **Comic Book** - Graphic novel style
5. **Spotlight** - Dramatic lighting effects
6. **Players Only** - Focus on athletes
7. **Painterly** - Artistic brush strokes
8. **Sportsnet** - Professional sports broadcast
9. **Black & White** - Classic monochrome
10. **Holographic** - Futuristic shimmer
11. **Layered Papercraft** - 3D paper art
12. **Neon Noir** - Cyberpunk aesthetic
13. **Risograph** - Vintage print style
14. **Ukiyo-e** - Japanese woodblock
15. **Blueprint** - Technical drawing
16. **Glitch** - Digital distortion
17. **Voxel** - 3D pixel art
18. **Retrofuturism** - 80s sci-fi
19. **Ink Splatter** - Dynamic paint effects
20. **Engraving** - Classic etched look
21. **Fubo** - Brand-specific styling
22. **Claymation** - Stop-motion animation
23. **Crystalline** - Geometric crystal
24. **Liquid Metal** - Metallic fluid
25. **Light Trails** - Motion blur effects
26. **Topographic** - Map-like contours

## 🏈 Team Support

The system includes support for 200+ teams across major sports leagues:

- **NFL** (32 teams) - Arizona Cardinals, Atlanta Falcons, etc.
- **NBA** (30 teams) - Atlanta Hawks, Boston Celtics, etc.
- **MLB** (30 teams) - Arizona Diamondbacks, Atlanta Braves, etc.
- **NHL** (32 teams) - Anaheim Ducks, Arizona Coyotes, etc.
- **MLS** (28 teams) - Atlanta United FC, Austin FC, etc.
- **Premier League** (10 teams) - Arsenal, Chelsea, etc.
- **La Liga** (5 teams) - Real Madrid, Barcelona, etc.
- **Tennis** (4 tournaments) - Wimbledon, US Open, etc.
- **F1** (4 teams) - Ferrari, Mercedes, etc.
- **Rugby** (8 teams) - All Blacks, Springboks, etc.
- **FIBA** (8 teams) - USA, Spain, etc.

## 🛠️ Manual Setup (Alternative)

If the setup script doesn't work, you can set up manually:

1. **Install Python packages:**
   ```bash
   pip3 install flask flask-cors python-dotenv google-generativeai pillow
   ```

2. **Create .env file:**
   ```bash
   echo "GEMINI_API_KEY=your_api_key_here" > .env
   ```

3. **Start the server:**
   ```bash
   cd backend
   python3 app.py
   ```

4. **Open the application:**
   - Open `index_v2.html` in your browser
   - Or go to http://localhost:5001

## 🔧 Troubleshooting

### Common Issues

**"Python 3 not found"**
- Install Python 3 from https://www.python.org/downloads/
- Make sure to check "Add Python to PATH" during installation

**"pip3 not found"**
- Install pip3: `python3 -m ensurepip --upgrade`
- Or install via package manager (Homebrew on Mac)

**"API key not working"**
- Make sure you've replaced `your_api_key_here` in the `.env` file
- Verify your API key is active at https://makersuite.google.com/app/apikey
- Check that the `.env` file is in the `backend/` directory

**"Server won't start"**
- Make sure port 5001 is not in use by another application
- Check that all Python packages are installed correctly
- Verify the `.env` file exists and has a valid API key

**"Images not generating"**
- Check your internet connection
- Verify your Gemini API key has sufficient quota
- Check the browser console for error messages

### Getting Help

1. Check the browser console (F12) for error messages
2. Check the terminal where the server is running for backend errors
3. Verify all files are in the correct locations
4. Make sure the `.env` file is properly configured

## 📝 Usage Tips

1. **Upload Images** - Use single images or batch upload multiple files
2. **Add Text** - Enter team scores or highlight descriptions
3. **Select Styles** - Choose from 27+ available styles
4. **Generate** - Click "Generate Selected" for specific styles or "Test All Styles" for everything
5. **Download** - Click individual download buttons or use "Download All"

## 🎉 Enjoy!

The Fubo Thumbnail Style Generator v2.0 is ready to create amazing sports thumbnails. Have fun experimenting with different styles and creating professional-quality images!