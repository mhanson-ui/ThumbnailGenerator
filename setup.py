#!/usr/bin/env python3
"""
Setup script for the Generative Thumbnails AI Pipeline
"""
import os
import subprocess
import sys

def run_command(command, description):
    """Run a command and handle errors"""
    print(f"\n{description}...")
    try:
        result = subprocess.run(command, shell=True, check=True, capture_output=True, text=True)
        print(f"✅ {description} completed successfully")
        return True
    except subprocess.CalledProcessError as e:
        print(f"❌ {description} failed: {e.stderr}")
        return False

def main():
    print("🚀 Setting up Generative Thumbnails AI Pipeline")
    print("=" * 50)
    
    # Check if we're in the right directory
    if not os.path.exists('backend/requirements.txt'):
        print("❌ Please run this script from the project root directory")
        sys.exit(1)
    
    # Install Python dependencies
    if not run_command("pip install -r backend/requirements.txt", "Installing Python dependencies"):
        print("❌ Failed to install dependencies. Please check your Python environment.")
        sys.exit(1)
    
    # Check if .env file exists
    env_path = "backend/.env"
    if not os.path.exists(env_path):
        print(f"\n📝 Creating {env_path} file...")
        with open(env_path, 'w') as f:
            f.write("GEMINI_API_KEY=your_api_key_here\n")
        print(f"✅ Created {env_path}")
        print("⚠️  Please edit backend/.env and add your actual Gemini API key")
    else:
        print(f"✅ {env_path} already exists")
    
    print("\n🎉 Setup completed!")
    print("\nNext steps:")
    print("1. Edit backend/.env and add your Gemini API key")
    print("2. Run the backend: python backend/app.py")
    print("3. Open index.html in your browser")
    print("\nThe backend will run on http://localhost:5001")

if __name__ == "__main__":
    main()
