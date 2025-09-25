import os
import csv
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
import google.generativeai as genai
from PIL import Image
import io
import base64
import json

load_dotenv()

app = Flask(__name__)
CORS(app)

# Load team colors from CSV
def load_team_colors():
    """Load team colors from CSV file."""
    team_colors = {}
    try:
        with open('../team_colors.csv', 'r') as file:
            reader = csv.DictReader(file)
            for row in reader:
                # Skip comment lines
                if row['sport'].startswith('#'):
                    continue
                    
                key = f"{row['sport']}/{row['team_name']}"
                team_colors[key] = {
                    'sport': row['sport'],
                    'team_name': row['team_name'],
                    'primary_color': row['primary_color_hex'],
                    'secondary_color': row['secondary_color_hex'],
                    'accent_color': row['tertiary_color_hex'],
                    'text_color': row['text_color_hex']
                }
    except FileNotFoundError:
        print("Team colors CSV not found, using defaults")
    except Exception as e:
        print(f"Error loading team colors: {e}")
    
    return team_colors

# Load team colors on startup
TEAM_COLORS = load_team_colors()

def detect_league_team_from_path(file_path):
    """Detect league and team from file path structure."""
    if not file_path:
        return None, None
    
    # Handle different path formats
    path_parts = file_path.replace('\\', '/').split('/')
    
    # Look for league/team pattern (e.g., nfl/giants/helmet.jpg)
    if len(path_parts) >= 3:
        league = path_parts[-3].lower()  # Third to last part (nfl, nba, etc.)
        team = path_parts[-2].lower()    # Second to last part (team name)
        
        return league, team
    
    # Fallback: look for league/team pattern (e.g., nfl/giants.jpg)
    elif len(path_parts) >= 2:
        league = path_parts[-2].lower()  # Second to last part
        team = path_parts[-1].lower()    # Last part (filename without extension)
        
        # Remove file extension from team name
        if '.' in team:
            team = team.split('.')[0]
        
        return league, team
    
    return None, None

def get_team_colors(league, team):
    """Get team colors for a specific league/team combination."""
    if not league or not team:
        return None
    
    key = f"{league}/{team}"
    return TEAM_COLORS.get(key)

# Configure the Gemini API client
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

def get_optimized_style_prompt(style_name):
    """Get the optimized style prompt based on the GenerativeStylesV3 guide."""
    
    # Create a mapping from frontend style names to parsed file names
    style_mapping = {
        'video-game': 'video-game',
        'gradient': 'gradient',
        'hi-contrast': 'hi-contrast',
        'comic-book': 'comic-book',
        'spotlight': 'spotlight',
        'players-only': 'players-only-graphic',
        'painterly': 'painterly',
        'sportsnet': 'sportsnet',
        'black-white': 'black-and-white',
        'holographic': 'holographic-projection',
        'layered-papercraft': 'layered-papercraft-diorama',
        'neon-noir': 'neon-noir',
        'risograph': 'risograph-print',
        'ukiyo-e': 'ukiyo-e-woodblock',
        'blueprint': 'blueprint-schematic',
        'glitch': 'anamorphic-glitch',
        'voxel': 'voxel-art',
        'retrofuturism': 'retrofuturism',
        'ink-splatter': 'ink-splatter-sumi-e',
        'engraving': 'ornate-engraving',
        'fubo': 'fubo',
        'claymation': 'claymation',
        'crystalline': 'crystalline-growth',
        'liquid-metal': 'liquid-metal',
        'light-trails': 'light-trails-chrono-exposure',
        'topographic': 'topographic-contour-map'
    }
    
    # Map the style name if needed
    mapped_style_name = style_mapping.get(style_name, style_name)
    
    # Read the GenerativeStylesV3 file
    try:
        with open('../GenerativeStylesV3', 'r') as f:
            content = f.read()
    except:
        # Fallback if file not found
        content = ""
    
    # Parse the style descriptions from the file
    optimized_styles = {}
    
    # Extract style descriptions from the file content
    lines = content.split('\n')
    current_style = None
    current_description = []
    
    for line in lines:
        line = line.strip()
        if line.startswith('### **') and 'Style**' in line:
            # Extract style name - remove numbers and clean up
            style_name_clean = line.replace('### **', '').replace(' Style**', '')
            # Remove leading numbers and periods
            style_name_clean = ''.join([c for c in style_name_clean if not c.isdigit() and c != '.']).strip()
            style_name_clean = style_name_clean.lower().replace(' ', '-')
            current_style = style_name_clean
            current_description = []
        elif line.startswith('* [cite_start]**Core Concept:**') and current_style:
            # Extract core concept - remove citation numbers
            concept = line.replace('* [cite_start]**Core Concept:**', '')
            # Remove citation numbers like [cite: 95]
            import re
            concept = re.sub(r'\[cite: \d+\]', '', concept).strip()
            current_description.append(concept)
        elif line.startswith('* [cite_start]**Optimized Keywords:**') and current_style:
            # Extract keywords - remove citation numbers
            keywords = line.replace('* [cite_start]**Optimized Keywords:**', '')
            # Remove citation numbers like [cite: 96]
            import re
            keywords = re.sub(r'\[cite: \d+\]', '', keywords).strip()
            current_description.append(keywords)
            # Store the complete description
            optimized_styles[current_style] = ' '.join(current_description)
            current_style = None
            current_description = []
    
    # Fallback styles if file parsing fails
    if not optimized_styles:
        optimized_styles = {
            'video-game': "Transform this image into epic video game cover art style with professional sports game aesthetics. CRITICAL: Preserve the exact subject matter from the input image - if input shows a helmet, generate a helmet; if input shows a player, generate a player. Apply epic, dramatic lighting with cosmic or nebula-like background mixed with stadium elements. Key features include vibrant lens flares, glowing particle effects, and bold, futuristic typography. Use vibrant team colors and make it look like a professional sports video game cover with hyper-realistic render and intense action pose. IGNORE any reference images that show different subjects - use only the input image subject matter.",
            'comic-book': "Transform this image into a high-impact comic book superhero style with BOLD GRAPHICS and dramatic visual effects. Create thick black ink outlines, vibrant cel-shaded colors, and Ben-Day dot halftone patterns. Add dynamic action lines, motion streaks, and Kirby Krackle energy effects. Use dramatic lighting with high contrast shadows and highlights. Include COMIC BOOK GRAPHICS like speed lines, impact bursts, sound effects (POW!, BAM!, CRASH!), speech bubbles, and dynamic panel borders. Add GRAPHIC ELEMENTS like lightning bolts, energy auras, and stylized background patterns. Make it look like a superhero poster with pop art aesthetics and graphic novel art style. The composition should be action-packed with bold, stylized graphics and RICH COMIC BOOK VISUAL ELEMENTS - NO photographic elements, complete graphic reconstruction with authentic comic book graphics.",
            'painterly': "Transform the subject into a classic oil painting with visible brushstrokes, impasto texture, and traditional painting techniques. Create thick paint application with canvas texture, dramatic lighting, and hand-painted appearance. Focus on artistic brushwork and textured paint surface to achieve a genuine painted look, not a digital filter.",
            'blueprint-schematic': "Transform the subject into a detailed technical engineering blueprint with precise line drawings, measurements, and architectural annotations. Use white lines on a cyanotype blue background, cross-sectional views, technical callouts, and engineering notation. Create a professional technical drawing with schematic symbols and engineering diagrams. NO PHOTOGRAPHIC ELEMENTS - this should look like a real engineering blueprint.",
            'voxel-art': "A complete 100% reconstruction of the scene into 3D blocks, with no photographic elements. Build the entire composition using only 3D pixel blocks (voxels) in the style of Minecraft or Magicavoxel. Create a detailed isometric perspective with blocky, pixelated geometry. The subject should be rebuilt from scratch using voxel blocks, not filtered from a photo. Use vibrant, saturated colors typical of voxel art. This should look like a 3D pixel art render, not a pixelated photo.",
            'anamorphic-glitch': "Apply controlled digital glitch art techniques to create artistic digital distortion. Use RGB channel split, chromatic aberration, pixel sorting, and VHS-style scan lines for a modern glitch aesthetic. Create data corruption effects that are artistic and controlled, not total destruction. The result should be visually striking while maintaining the core subject matter.",
            'claymation': "COMPLETE RECONSTRUCTION: Transform the subject into a stop-motion claymation character. Create a 3D clay puppet with matte plasticine texture, visible fingerprint indentations, sculpting tool marks, and realistic clay seams. Use soft, diffused lighting typical of stop-motion photography. The character should look like a hand-sculpted clay figure with visible clay texture and handmade imperfections. Focus on the tactile, handmade quality of clay animation. This is NOT a filter - completely rebuild the subject as a clay sculpture.",
            'crystalline-growth': "Transform the subject into a crystalline sculpture with sharp, geometric facets that catch and refract light. Create geometric crystal facets with clean, angular cuts and prismatic light refraction. Use caustic lighting effects and internal glow to highlight the crystal structure. The subject should look like it's carved from a single crystal with dazzling prismatic effects. This works for ALL subjects - helmets, players, equipment - make them all look like faceted crystal sculptures.",
            'liquid-metal': "Transform the subject into a highly reflective, chrome-plated surface that acts like a perfect mirror. Create a flawless reflective surface with crystal clear reflections of the environment. Use photorealistic metal shader with mirror-like chrome plating and dynamic environmental reflections. The subject should look like it's made of liquid mercury or polished chrome. This works for ALL subjects - make them all look like perfect chrome mirrors.",
            'light-trails-chrono-exposure': "Create a dynamic long-exposure photograph that captures motion as trails of light. Use chrono-photography techniques with ghostly motion blur and vivid neon light streaks tracing the subject's movement. Create dynamic energy flow with team-colored light trails. This should look like a professional sports photography technique, not just a filter. Make it exciting and dynamic for sports content.",
            'topographic-contour-map': "Transform the subject into a topographic contour map using flowing 2D contour lines. Create elevation map-style line art that defines the subject's form through contour lines like a geographic map. Use data visualization aesthetics with clean, flowing lines that follow the subject's shape. Make it look like a professional topographic survey map. This should be practical and readable for sports content, not too abstract.",
            'layered-papercraft-diorama': "Construct a 3D sports papercraft diorama built from multiple layers of thick cardstock, featuring ENERGETIC ANGULAR SHAPES and sharp geometric sports cutouts like football helmets, jerseys, stadium elements, and athletic equipment with a tangible sense of depth. Create visible soft drop shadows between each layer, dimensional macro photography lighting, and handmade sports shadow box art. Include DYNAMIC ANGULAR field lines, goalposts, equipment details, and GEOMETRIC SPORTS SILHOUETTES with ZIGZAG PATTERNS and BOLD SHAPES. Use crisp, clean cutout shapes with ENERGETIC ANGLES and SHARP EDGES rather than organic curves. Add DYNAMIC LAYERING with overlapping geometric elements and BOLD CONTRASTING SHAPES. This should look like a handmade sports shadow box with sharp, ENERGETIC sports-themed paper cutouts, NOT a flat digital collage.",
            'players-only-graphic': "Transform the subject into a dynamic sports graphic focusing on the player/athlete. Use the PREDOMINANT TEAM COLORS from the input image - extract the main colors (jersey colors, helmet colors, team branding) and use them as the primary color palette. Create bold, high-contrast graphics with clean typography and dynamic composition. Emphasize athleticism and movement with strong visual hierarchy. Make it look like professional sports graphics used in broadcasts and social media. CRITICAL: Preserve the exact subject matter from the input image and use the team colors visible in the input image."
        }
    
    return optimized_styles.get(mapped_style_name, "Apply a creative and artistic transformation to this image, making it visually striking and unique while maintaining the core subject matter.")

def should_skip_reference_image(style_name):
    """Determine if we should skip reference image for this style to avoid subject conflicts."""
    # Styles where reference images might override the input subject matter
    skip_styles = [
        'players-only',  # Reference shows helmet, but we want to preserve player input
        'painterly',     # Reference shows helmet, but we want to preserve player input  
        'sportsnet',     # Reference shows player, but we want to preserve helmet input
        'blueprint',     # Reference shows player, but we want to preserve helmet input
        'retrofuturism'  # Reference shows player, but we want to preserve helmet input
    ]
    return style_name in skip_styles

def load_reference_image(style_name):
    """Load the reference image for a given style."""
    try:
        # Skip reference image if it might cause subject conflicts
        if should_skip_reference_image(style_name):
            print(f"Skipping reference image for {style_name} to preserve input subject matter")
            return None
            
        # Map style names to reference image filenames
        reference_mapping = {
            'video-game': 'video-game.jpeg',
            'gradient': 'gradient.jpg',
            'hi-contrast': 'hi-contrast.jpeg',
            'comic-book': 'comic-book.jpeg',
            'spotlight': 'spotlight.jpeg',
            'players-only': 'players-only.jpg',
            'painterly': 'painterly.jpeg',
            'sportsnet': 'sportsnet.jpeg',
            'black-white': 'black-white.jpeg',
            'holographic': 'holographic.jpeg',
            'layered-papercraft': 'layered-papercraft.jpg',
            'neon-noir': 'neon-noir.jpg',
            'risograph': 'risograph.jpeg',
            'ukiyo-e': 'ukiyo-e.jpeg',
            'blueprint': 'blueprint.jpeg',
            'glitch': 'glitch.jpg',
            'voxel': 'voxel.jpeg',
            'retrofuturism': 'retrofuturism.jpeg',
            'ink-splatter': 'ink-splatter.jpeg',
            'engraving': 'engraving.jpeg',
            'fubo': 'fubo.jpg',
            'claymation': 'claymation.jpg',
            'crystalline': 'crystalline.jpeg',
            'liquid-metal': 'liquid-metal.png',
            'light-trails': 'light-trails.jpg',
            'topographic': 'topographic.jpg'
        }
        
        reference_filename = reference_mapping.get(style_name)
        if not reference_filename:
            return None
            
        reference_path = f'style_references/{reference_filename}'
        if os.path.exists(reference_path):
            with open(reference_path, 'rb') as f:
                return f.read()
        else:
            print(f"Reference image not found: {reference_path}")
            return None
            
    except Exception as e:
        print(f"Error loading reference image for {style_name}: {e}")
        return None

def create_style_prompt(style, metadata, league=None, team=None, team_colors=None):
    """Create a detailed prompt based on the selected style and metadata."""
    
    # Add system-level text preservation instruction
    text_preservation_warning = """
    CRITICAL SYSTEM INSTRUCTION: 
    You are required to preserve ALL text content exactly as provided in the metadata. 
    Do NOT modify, correct, translate, or change any text in any way. 
    Use the exact spelling, capitalization, punctuation, and formatting provided.
    This is a non-negotiable requirement for this task.
    """
    
    # Add aspect ratio and centering instruction
    aspect_ratio_instruction = """
    ASPECT RATIO AND COMPOSITION REQUIREMENTS:
    Generate the final image in a 2:3 portrait aspect ratio (vertical orientation).
    The image should be taller than it is wide, with approximately a 2:3 width-to-height ratio.
    CRITICAL: Center all subjects (helmets, players, text) in the frame
    Ensure no important elements are cropped or cut off
    Maintain proper spacing around all elements
    This format is optimal for mobile viewing, social media thumbnails, and player-focused sports content.
    Maintain the artistic integrity and visual impact of the style while working within portrait orientation.
    """
    
    # Use the optimized style prompts from GenerativeStylesV3
    base_prompt = get_optimized_style_prompt(style.lower())
    
    # Add reference image context
    reference_context = """
    REFERENCE IMAGE CONTEXT - STYLE ONLY:
    Use the provided reference image ONLY as a visual guide for style, aesthetic, and visual treatment.
    Match the color palette, lighting, texture, and overall visual approach shown in the reference.
    The reference image demonstrates the target style - replicate its visual characteristics while adapting to the new subject matter.
    DO NOT copy the subject matter from the reference image - use the INPUT IMAGE subject matter only.
    The reference image is for STYLE GUIDANCE ONLY, not for determining what object to generate.
    """
    
    # Add critical subject preservation instruction
    subject_preservation_instruction = """
    🚨 CRITICAL SUBJECT PRESERVATION - ABSOLUTE REQUIREMENT 🚨
    
    THE INPUT IMAGE DETERMINES WHAT OBJECT TO GENERATE. REFERENCE IMAGES ARE FOR STYLE ONLY.
    
    STEP 1: IDENTIFY THE INPUT SUBJECT
    - Look at the INPUT IMAGE only
    - Identify what object is shown (helmet, player, ball, equipment, etc.)
    - This is the ONLY object you can generate
    
    STEP 2: GENERATE THE EXACT SAME OBJECT
    - HELMET input → Generate HELMET (never a player)
    - PLAYER input → Generate PLAYER (never a helmet)
    - BALL input → Generate BALL (never a player or helmet)
    - EQUIPMENT input → Generate EQUIPMENT (never a player or helmet)
    
    STEP 3: APPLY STYLE TO THE SAME OBJECT
    - Keep the exact same object type from the input
    - Only change colors, lighting, textures, effects
    - NEVER change what the object IS
    
    🚨 REFERENCE IMAGES SHOW STYLE ONLY - NOT WHAT TO GENERATE 🚨
    🚨 INPUT IMAGE DETERMINES SUBJECT - REFERENCE DETERMINES STYLE 🚨
    🚨 IGNORE ANY REFERENCE IMAGES THAT SHOW DIFFERENT SUBJECTS 🚨
    🚨 USE REFERENCE IMAGES ONLY FOR STYLE GUIDANCE, NOT FOR SUBJECT MATTER 🚨
    🚨 VIOLATION = COMPLETE FAILURE 🚨
    """
    
    # Add team color extraction instruction for players-only style
    team_color_instruction = ""
    if style == 'players-only':
        team_color_instruction = """
    🎨 TEAM COLOR EXTRACTION - CRITICAL FOR PLAYERS-ONLY STYLE 🎨
    
    EXTRACT TEAM COLORS FROM THE INPUT IMAGE:
    - Identify the predominant colors in the input image (jersey colors, helmet colors, team branding)
    - Use these exact colors as the primary color palette for the generated image
    - Maintain the team's visual identity and color scheme
    - If the input shows a helmet, use the helmet's team colors
    - If the input shows a player, use the jersey's team colors
    - Preserve the team's brand colors throughout the design
    
    This ensures the generated image maintains the team's visual identity.
    """
    
    # Add metadata context with simplified text treatment
    meta = {}
    if metadata:
        try:
            meta = json.loads(metadata) if isinstance(metadata, str) else metadata
            text_elements = []
            
            # Handle simplified text metadata
            if meta.get('textType') and meta.get('textContent'):
                text_type = meta['textType']
                text_content = meta['textContent']
                
                if text_type == 'scores':
                    text_elements.append(f"Team Scores: '{text_content}' - make this the primary text element. CRITICAL: Use this EXACT text, do not modify or summarize.")
                elif text_type == 'highlight':
                    text_elements.append(f"Highlight Description: '{text_content}' - make this the primary text element. CRITICAL: Use this EXACT text, do not modify or summarize.")
            
            if text_elements:
                text_instructions = " | ".join(text_elements)
                base_prompt += f"""
                
                TEXT TREATMENT REQUIREMENTS - CRITICAL INSTRUCTIONS FOR 2:3 PORTRAIT FORMAT:
                - {text_instructions}
                
                MANDATORY TEXT PRESERVATION RULES:
                - NEVER change, modify, or correct any text content provided
                - NEVER fix spelling errors, typos, or grammatical issues
                - NEVER change capitalization, punctuation, or formatting
                - NEVER translate or convert text to different languages
                - NEVER abbreviate or expand text content
                - NEVER add or remove words from the provided text
                - Use the EXACT text as provided, character for character
                - If text seems incorrect, still use it exactly as provided
                - Preserve all special characters, numbers, and symbols exactly
                """
        except Exception as e:
            print(f"Error processing metadata: {e}")
            meta = {}
    
    # Handle style parameters including overall mood
    mood_instruction = ""
    if meta.get('styleParameters'):
        style_params = meta['styleParameters']
        mood = style_params.get('overallMood', 'neutral')
        
        if mood == 'energetic':
            mood_instruction = """
OVERALL MOOD: ENERGETIC
Create a high-energy, dynamic atmosphere with:
- Bold, vibrant colors and intense lighting
- Dynamic movement and action-oriented composition
- Exciting, fast-paced visual energy
- Strong contrasts and dramatic effects
"""
        elif mood == 'dramatic':
            mood_instruction = """
OVERALL MOOD: DRAMATIC
Create a dramatic, intense atmosphere with:
- Deep shadows and strong lighting contrasts
- Serious, powerful visual impact
- Cinematic lighting and composition
- Bold, commanding presence
"""
        elif mood == 'calm':
            mood_instruction = """
OVERALL MOOD: CALM
Create a peaceful, serene atmosphere with:
- Soft, gentle lighting and muted tones
- Relaxed, composed visual energy
- Subtle, harmonious color palette
- Tranquil, balanced composition
"""
        else:  # neutral
            mood_instruction = """
OVERALL MOOD: NEUTRAL
Create a balanced, professional atmosphere with:
- Natural, even lighting
- Clean, clear composition
- Standard color saturation
- Professional, polished appearance
"""
    
    # Add team color instructions if available
    team_color_instruction = ""
    if team_colors and league and team:
        team_color_instruction = f"""
TEAM COLOR SPECIFICATION - CRITICAL FOR ACCURATE BRANDING:
League: {league.upper()}
Team: {team.upper()}
Primary Color: {team_colors['primary_color']}
Secondary Color: {team_colors['secondary_color']}
Accent Color: {team_colors['accent_color']}
Text Color: {team_colors['text_color']}

USE THESE EXACT COLORS in the generated image:
- Primary color should dominate the design
- Secondary color for supporting elements
- Accent color for highlights and details
- Text color for any text elements
- Maintain the team's visual identity and brand consistency
"""
    
    # Combine all prompt elements - SUBJECT PRESERVATION FIRST (highest priority)
    # Put subject preservation at the very beginning to override everything else
    final_prompt = subject_preservation_instruction + "\n\n" + team_color_instruction + "\n\n" + text_preservation_warning + "\n\n" + mood_instruction + "\n\n" + aspect_ratio_instruction + "\n\n" + base_prompt + "\n\n" + reference_context
    return final_prompt

@app.route('/generate', methods=['POST'])
def generate_images():
    """
    This endpoint will receive image data, a style, and metadata,
    then use the Gemini API to generate styled images.
    """
    try:
        print("Received request to generate images")
        
        # Get the uploaded image
        if 'image' not in request.files:
            return jsonify({'error': 'No image file provided'}), 400
        
        image_file = request.files['image']
        if image_file.filename == '':
            return jsonify({'error': 'No image file selected'}), 400
        
        # Get style and metadata
        style = request.form.get('style', 'comic-book')
        metadata = request.form.get('metadata', '{}')
        slot_parameters = request.form.get('slotParameters', '[]')
        
        print(f"Style: {style}")
        print(f"Metadata: {metadata}")
        print(f"Slot Parameters: {slot_parameters}")
        
        # Process the image
        try:
            image = Image.open(image_file)
            
            # Convert to RGB if necessary
            if image.mode != 'RGB':
                image = image.convert('RGB')
                
            # Resize if too large (optional, to save processing time)
            max_size = 1024
            if image.width > max_size or image.height > max_size:
                image.thumbnail((max_size, max_size), Image.Resampling.LANCZOS)
                
        except Exception as e:
            print(f"Error processing image: {str(e)}")
            return jsonify({'error': f'Invalid image file: {str(e)}'}), 400

        # Create the prompt based on style and metadata
        prompt = create_style_prompt(style, metadata)
        print(f"Generated prompt: {prompt[:200]}...")
        
        # Load reference image for the style
        reference_image_data = load_reference_image(style)
        if reference_image_data:
            print(f"Loaded reference image for {style}")
            try:
                reference_image = Image.open(io.BytesIO(reference_image_data))
                # Convert to RGB if necessary
                if reference_image.mode != 'RGB':
                    reference_image = reference_image.convert('RGB')
                print(f"Reference image loaded: {reference_image.size}")
            except Exception as e:
                print(f"Error processing reference image: {e}")
                reference_image = None
        else:
            print(f"No reference image found for {style}")
            reference_image = None
        
        # Initialize the Gemini model - use the correct model for image generation
        model = genai.GenerativeModel('gemini-2.5-flash-image-preview')
        
        # Generate the styled image
        try:
            print("Calling Gemini API...")
            
            # Prepare content for generation
            content = [prompt, image]
            if reference_image:
                content.append(reference_image)
                print("Including reference image in generation")
            
            # Generate the styled image
            response = model.generate_content(content)
            print(f"Response received: {type(response)}")
                
        except Exception as e:
            print(f"Error calling Gemini API: {str(e)}")
            return jsonify({'error': f'Failed to generate image with AI: {str(e)}'}), 500
        
        generated_images = []
        
        # Process the response to extract generated images
        if hasattr(response, 'candidates') and response.candidates:
            for part in response.candidates[0].content.parts:
                print(f"Processing part: {type(part)}")
                if hasattr(part, 'inline_data') and part.inline_data:
                    # Convert the generated image to base64 for sending to frontend
                    image_data = part.inline_data.data
                    
                    # Process image to ensure 2:3 aspect ratio
                    try:
                        from io import BytesIO
                        import base64
                        
                        # Load the generated image
                        generated_img = Image.open(BytesIO(image_data))
                        
                        # Calculate target dimensions for 2:3 aspect ratio
                        current_width, current_height = generated_img.size
                        target_ratio = 2/3  # width/height
                        current_ratio = current_width / current_height
                        
                        # Only crop if significantly off from 2:3 ratio (more than 10% difference)
                        if abs(current_ratio - target_ratio) > 0.1:
                            if current_ratio > target_ratio:
                                # Image is too wide, crop width
                                new_width = int(current_height * target_ratio)
                                new_height = current_height
                                left = (current_width - new_width) // 2
                                generated_img = generated_img.crop((left, 0, left + new_width, new_height))
                            elif current_ratio < target_ratio:
                                # Image is too tall, crop height
                                new_width = current_width
                                new_height = int(current_width / target_ratio)
                                top = (current_height - new_height) // 2
                                generated_img = generated_img.crop((0, top, new_width, top + new_height))
                        
                        # Resize to a reasonable size while maintaining aspect ratio
                        max_dimension = 1200
                        if generated_img.width > max_dimension or generated_img.height > max_dimension:
                            generated_img.thumbnail((max_dimension, max_dimension), Image.Resampling.LANCZOS)
                        
                        # Convert back to base64
                        img_buffer = BytesIO()
                        generated_img.save(img_buffer, format='PNG')
                        image_base64 = base64.b64encode(img_buffer.getvalue()).decode('utf-8')
                        
                    except Exception as e:
                        print(f"Error processing image aspect ratio: {e}")
                        # Fallback to original image if processing fails
                        image_base64 = base64.b64encode(image_data).decode('utf-8')
                    
                    generated_images.append({
                        'name': f'{style.title()} Style',
                        'data': f'data:image/png;base64,{image_base64}'
                    })
                elif hasattr(part, 'text') and part.text:
                    print(f"Text response: {part.text}")
        else:
            print("No candidates in response")
        
        if not generated_images:
            return jsonify({'error': 'No images were generated'}), 500
            
        return jsonify({
            'success': True,
            'message': 'Images generated successfully!',
            'style': style,
            'metadata': metadata,
            'image': generated_images[0]['data'] if generated_images else None,
            'generated_images': generated_images
        })
        
    except Exception as e:
        print(f"Error in generate_images: {str(e)}")
        return jsonify({'error': f'Internal server error: {str(e)}'}), 500

@app.route('/generate_bulk', methods=['POST'])
def generate_bulk_images():
    """
    This endpoint handles bulk image generation with sport/team detection.
    Expects JSON data with base64 images and file paths.
    """
    try:
        print("Received bulk generation request")
        
        data = request.get_json()
        style = data.get('style')
        metadata = data.get('metadata', {})
        slot_parameters = data.get('slotParameters', [])
        images = data.get('images', [])
        image_paths = data.get('imagePaths', [])
        
        print(f"Bulk request - Style: {style}")
        print(f"Images: {len(images)}")
        print(f"Image paths: {image_paths}")
        
        if not images:
            return jsonify({'error': 'No images provided'}), 400
        
        # Process each image
        generated_images = []
        for i, image_data in enumerate(images):
            try:
                # Decode base64 image
                if ',' in image_data:
                    image_data = image_data.split(',')[1]
                
                image_bytes = base64.b64decode(image_data)
                image = Image.open(io.BytesIO(image_bytes))
                
                # Convert to RGB if necessary
                if image.mode != 'RGB':
                    image = image.convert('RGB')
                
                # Detect league and team from file path
                league, team = None, None
                team_colors = None
                
                if i < len(image_paths):
                    league, team = detect_league_team_from_path(image_paths[i])
                    if league and team:
                        team_colors = get_team_colors(league, team)
                        print(f"Detected league: {league}, team: {team}")
                        if team_colors:
                            print(f"Team colors: {team_colors}")
                
                # Create style prompt with league/team context
                prompt = create_style_prompt(style, metadata, league, team, team_colors)
                
                # Load reference image if available
                reference_image_data = load_reference_image(style)
                reference_image = None
                if reference_image_data:
                    try:
                        reference_image = Image.open(io.BytesIO(reference_image_data))
                        if reference_image.mode != 'RGB':
                            reference_image = reference_image.convert('RGB')
                    except Exception as e:
                        print(f"Error processing reference image: {e}")
                        reference_image = None
                
                # Generate image using Gemini
                model = genai.GenerativeModel('gemini-2.5-flash-image-preview')
                
                content = [prompt, image]
                if reference_image:
                    content.append(reference_image)
                
                generated_content = model.generate_content(content)
                
                # Extract generated image
                if generated_content.candidates and generated_content.candidates[0].content.parts:
                    generated_image = generated_content.candidates[0].content.parts[0]
                    if hasattr(generated_image, 'inline_data'):
                        generated_images.append({
                            'data': f"data:image/jpeg;base64,{generated_image.inline_data.data}",
                            'index': i,
                            'league': league,
                            'team': team,
                            'team_colors': team_colors
                        })
                    else:
                        return jsonify({'error': 'No image generated'}), 500
                else:
                    return jsonify({'error': 'No image generated'}), 500
                    
            except Exception as e:
                print(f"Error processing image {i}: {e}")
                return jsonify({'error': f'Error processing image {i}: {str(e)}'}), 500
        
        return jsonify({
            'success': True,
            'message': 'Images generated successfully!',
            'style': style,
            'metadata': metadata,
            'image': generated_images[0]['data'] if generated_images else None,
            'generated_images': generated_images
        })
        
    except Exception as e:
        print(f"Error in generate_bulk_images: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/team_colors.csv')
def serve_team_colors():
    """Serve the team colors CSV file."""
    try:
        with open('../team_colors.csv', 'r') as file:
            content = file.read()
        return content, 200, {'Content-Type': 'text/csv'}
    except FileNotFoundError:
        return "Team colors CSV not found", 404
    except Exception as e:
        return f"Error loading team colors: {str(e)}", 500

if __name__ == '__main__':
    app.run(debug=True, port=5001)
