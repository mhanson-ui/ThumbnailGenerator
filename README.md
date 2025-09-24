# Fubo Thumbnail Style Generator v1.0

Transform your sports images into professional-grade visuals with our AI-powered styling pipeline. This application uses Google's Gemini 2.5 Flash Image API to apply 30+ unique artistic styles to sports images while preserving subject matter and maintaining 2:3 portrait aspect ratio.

## 🚀 Features

### Core Functionality
- **30+ AI-Powered Styles**: From comic book to thermal imaging, video game to liquid metal
- **Subject Preservation**: Helmet inputs stay helmets, player inputs stay players
- **2:3 Portrait Optimization**: Perfect for mobile viewing and social media
- **Multi-Image Batch Processing**: Process multiple images with all styles
- **Reference Image Integration**: Consistent style application using reference images

### Text Integration
- **Simplified Metadata**: Choose between team scores or highlight descriptions
- **Exact Text Preservation**: AI maintains spelling, punctuation, and formatting
- **Portrait-Optimized Layout**: Text positioning optimized for 2:3 aspect ratio

### Style Categories
- **Graphic Styles**: Comic book, video game, blueprint, glitch
- **Artistic Styles**: Painterly, claymation, crystalline, stained glass
- **Technical Styles**: Thermal, voxel, holographic, liquid metal
- **Sports-Specific**: Fubo brand style, sportsnet, players-only
- **Creative Effects**: Neon noir, light trails, double exposure, risograph

## 🛠️ Technical Stack

### Backend
- **Flask**: Python web framework
- **Gemini 2.5 Flash Image API**: Google's latest image generation model
- **Pillow**: Image processing and manipulation
- **Flask-CORS**: Cross-origin request handling

### Frontend
- **HTML5/CSS3**: Modern web standards
- **TailwindCSS**: Utility-first CSS framework
- **AOS (Animate On Scroll)**: Smooth animations
- **Feather Icons**: Clean iconography
- **JSZip**: Client-side ZIP file creation

### AI Integration
- **GenerativeStylesV3**: Single source of truth for style descriptions
- **Reference Image System**: Visual consistency through reference images
- **Subject Preservation**: Aggressive instructions to maintain input subject matter
- **Style-Specific Parameters**: Granular control over style application

## 📁 Project Structure

```
GenerativeThumbnails/
├── backend/
│   ├── app.py                 # Flask backend application
│   ├── requirements.txt       # Python dependencies
│   └── style_references/      # Reference images for each style
├── index.html                 # Main frontend application
├── app.js                     # Frontend JavaScript logic
├── styles.css                 # Custom CSS styles
├── GenerativeStylesV3         # Master style descriptions
├── archive/                   # Archived old metadata files
└── backups/                   # Backup versions
```

## 🚀 Quick Start

### Prerequisites
- Python 3.8+
- Google Gemini API key
- Modern web browser

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd GenerativeThumbnails
   ```

2. **Set up the backend**
   ```bash
   cd backend
   pip install -r requirements.txt
   ```

3. **Configure environment variables**
   ```bash
   # Create .env file in backend directory
   echo "GEMINI_API_KEY=your_api_key_here" > .env
   ```

4. **Start the backend server**
   ```bash
   python app.py
   ```

5. **Open the frontend**
   - Open `index.html` in your web browser
   - Or serve via HTTP server: `python -m http.server 8080`

## 🎨 Usage

### Basic Workflow
1. **Upload Images**: Single image or batch upload
2. **Select Text Content**: Choose team scores or highlight description
3. **Choose Styles**: Select from 30+ available styles
4. **Generate**: AI processes images with selected styles
5. **Download**: Individual images or ZIP file with all results

### Style Selection
- **Preset Styles**: Quick selection of popular styles
- **Custom Styles**: Mix and match with weighting controls
- **Test All Styles**: Generate all styles for comparison
- **Style-Specific Parameters**: Fine-tune individual style characteristics

### Text Integration
- **Team Scores**: Format like "Giants 3 - Cowboys 28"
- **Highlight Descriptions**: Descriptive text like "New York Giants get smoked again"
- **Exact Preservation**: AI maintains your exact text formatting

## 🔧 Configuration

### Style Customization
Edit `GenerativeStylesV3` to modify style descriptions and parameters.

### Reference Images
Add reference images to `backend/style_references/` to improve style consistency.

### API Configuration
Update `backend/app.py` to modify API settings, prompts, or processing logic.

## 📊 Performance

- **Processing Time**: ~2-3 seconds per image per style
- **Image Quality**: High-resolution 2:3 portrait format
- **Batch Processing**: Efficient handling of multiple images
- **Memory Usage**: Optimized for production deployment

## 🔒 Security

- **API Key Protection**: Environment variable storage
- **Input Validation**: Secure file upload handling
- **CORS Configuration**: Proper cross-origin setup
- **Error Handling**: Graceful failure management

## 🐛 Troubleshooting

### Common Issues
- **API Key Errors**: Verify GEMINI_API_KEY in .env file
- **Port Conflicts**: Change port in app.py if 5001 is in use
- **Browser Caching**: Hard refresh (Ctrl+F5) to load latest JavaScript
- **Image Upload Issues**: Check file size and format compatibility

### Debug Mode
Enable debug logging in `backend/app.py` for detailed error information.

## 📈 Roadmap

### v1.1 (Planned)
- [ ] Additional style categories
- [ ] Batch style processing optimization
- [ ] User authentication system
- [ ] Style preview functionality

### v1.2 (Future)
- [ ] Custom style creation interface
- [ ] API rate limiting and optimization
- [ ] Cloud deployment support
- [ ] Advanced text positioning controls

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is proprietary software. All rights reserved.

## 🆘 Support

For technical support or feature requests, please contact the development team.

---

**Version**: 1.0  
**Last Updated**: September 24, 2025  
**Status**: Stable Release