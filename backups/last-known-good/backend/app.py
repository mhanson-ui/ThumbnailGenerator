import os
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

# Configure the Gemini API client
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

def create_style_prompt(style, metadata):
    """Create a detailed prompt based on the selected style and metadata."""
    
    # Add system-level text preservation instruction
    text_preservation_warning = """
    CRITICAL SYSTEM INSTRUCTION: 
    You are required to preserve ALL text content exactly as provided in the metadata. 
    Do NOT modify, correct, translate, or change any text in any way. 
    Use the exact spelling, capitalization, punctuation, and formatting provided.
    This is a non-negotiable requirement for this task.
    """
    
    style_prompts = {
        'magazine': "Transform this image into a highly polished magazine editorial style with professional lighting, clean composition, and sophisticated color grading. Make it look like it belongs in a high-end sports or lifestyle magazine.",
        'comic': "Transform this image into a dynamic comic book superhero style with bold colors, dramatic lighting, strong contrast, and an action-packed aesthetic. Add comic book-style effects and make it look like a superhero poster.",
        'espn': "Transform this image into a professional ESPN-style sports broadcast image with high-quality sports photography lighting, dynamic composition, and broadcast-ready polish. Make it look like it's from a major sports network.",
        'video-game': "Transform this image into epic video game cover art style like Madden NFL. Create dramatic lighting on the player in a dynamic action pose, with a cosmic or nebula-like space scene background mixed with stadium elements. Add vibrant lens flares, glowing particle effects, and bold, futuristic typography. Use vibrant team colors and make it look like a professional sports video game cover.",
        'gradient': "Transform this image into a clean, modern style featuring player cutouts against a simple two- or three-color gradient background. Use colored rim lighting that matches the background gradient. Keep it minimalist with subtle, glowing abstract shapes. Make it look like a professional sports graphic design.",
        'hi-contrast': "Transform this image using harsh, dramatic lighting to create a gritty and intense mood. Use deep, crushed-black shadows and bright, blown-out highlights with very little detail in the mid-tones. Make colors highly saturated to enhance the dramatic effect, resembling a flash photograph taken at night with stadium lights.",
        'comic-book': "Transform this image to look like a panel from a graphic novel or comic book. Add a halftone dot pattern (Ben-Day dots), thick black outlines around subjects, and a simplified, cel-shaded color palette. Create a stylized, non-photorealistic, graphic look with vibrant colors.",
        'spotlight': "Transform this image to create a highly dramatic and focused look by isolating the player against a pitch-black or very dark background. Illuminate the player with a single, focused light source as if under a theatrical spotlight. Create sharp highlights and deep shadows, drawing all attention to the subject with high drama.",
        'players-only': "Transform this image into a clean, graphic design-focused style with player cutouts on a plain, solid-color background. Keep the composition simple and character-focused with no extra text or graphics. Make it minimalist and professional.",
        'painterly': "Transform this image to give it the appearance of a digital painting. Add visible brushstrokes, blended colors, and a texture that mimics an oil or acrylic painting on canvas. Make it artistic and expressive, moving away from photorealism while maintaining the subject's essence.",
        'sportsnet': "Transform this image to mimic the on-screen graphics used in professional sports broadcasts like ESPN or Fox Sports. Layer clean, futuristic UI elements, stat boxes, and network-style logos over the player photograph. Make it clean, professional, and information-driven with broadcast-quality graphics.",
        'black-white': "Transform this image into a classic monochrome treatment with high-contrast black and white conversion that produces deep blacks and bright whites. Add a subtle film grain to enhance the gritty, photojournalistic, and timeless feel.",
        'fish-eye': "Transform this image to simulate a photo taken with an ultra-wide fisheye lens. Create a strong visual distortion with a bulging, spherical appearance where straight lines near the edges appear curved. Provide a wide, immersive, and dynamic point of view.",
        'players-graphic': "Transform this image into a dynamic poster-style composition with player cutouts, team logos, bold typography, and abstract shapes. Build on the Players Only style by adding graphic elements to create a more dynamic, poster-like composition with professional sports graphic design elements.",
        'holographic': "Transform this image into a flickering, translucent holographic projection. Create a blue-tinted, semi-transparent effect with scan lines, glitch artifacts, and a futuristic digital appearance. Make it look like a hologram from a sci-fi movie.",
        'liquid-metal': "Transform this image into a polished, reflective liquid metal surface. Create a chrome-like finish with metallic reflections, smooth curves, and a highly reflective surface that distorts and reflects the environment around it.",
        'carbon-fiber': "Transform this image to have the texture and appearance of forged carbon fiber composite material. Create a woven, matte black surface with subtle fiber patterns and a high-tech, lightweight material aesthetic.",
        'crystalline': "Transform this image into a translucent, geometric crystal formation. Create a crystalline structure with sharp edges, internal light refraction, and a gem-like appearance with purple and pink tones.",
        'claymation': "Transform this image into a stop-motion clay animation style. Create a handcrafted, slightly imperfect appearance with visible fingerprints, soft edges, and the distinctive look of clay characters from films like Wallace and Gromit.",
        'tapestry': "Transform this image into a woven wall hanging tapestry. Create a textile texture with visible warp and weft threads, rich colors, and the appearance of hand-woven fabric with intricate patterns.",
        'thermal': "Transform this image into an infrared thermal imaging visualization. Create a heat map effect with red, yellow, and blue color gradients representing different temperature zones, making it look like a thermal camera image.",
        'light-trails': "Transform this image using long exposure photography techniques. Create motion blur trails, light streaks, and a sense of movement and speed with blurred backgrounds and sharp subject focus.",
        'neon-noir': "Transform this image into a cyberpunk neon noir aesthetic. Create a dark, rainy night scene with neon lights reflecting on wet surfaces, high contrast lighting, and a futuristic urban atmosphere.",
        'risograph': "Transform this image into a grainy, misaligned risograph print. Create a DIY zine aesthetic with overlapping color layers, slight registration errors, and the distinctive look of risograph printing.",
        'double-exposure': "Transform this image using double exposure photography techniques. Blend the main subject with a secondary image (like a landscape or abstract pattern) to create a layered, artistic composition.",
        'ukiyo-e': "Transform this image into a Japanese woodblock print (ukiyo-e) style. Create flat colors, bold outlines, and the distinctive aesthetic of traditional Japanese art with simplified forms and vibrant colors.",
        'art-deco': "Transform this image into a 1920s Art Deco style. Create geometric patterns, metallic surfaces, and the luxurious, symmetrical aesthetic of the Art Deco movement with bold lines and elegant curves.",
        'stained-glass': "Transform this image into a Gothic cathedral stained glass window effect. Create segmented sections with bold black outlines, rich colors, and the appearance of light shining through colored glass.",
        'blueprint': "Transform this image into a technical architectural blueprint. Create a cyan and white color scheme with technical lines, measurements, and the precise, technical appearance of engineering drawings.",
        'glitch': "Transform this image using digital glitch art techniques. Create pixel sorting, color channel separation, digital noise, and the aesthetic of corrupted digital files and data errors.",
        'voxel': "Transform this image into a 3D pixelated voxel art style. Create a blocky, Minecraft-like aesthetic with cubic pixels and a low-resolution, geometric appearance.",
        'retrofuturism': "Transform this image into a 1950s atomic age retrofuturistic style. Create a vintage sci-fi aesthetic with atomic symbols, chrome surfaces, and the optimistic futuristic vision of the 1950s.",
        'ink-splatter': "Transform this image using East Asian ink wash painting techniques. Create flowing, organic brushstrokes with varying opacity, splattered ink effects, and the expressive style of traditional Chinese or Japanese painting.",
        'engraving': "Transform this image into a classical steel plate engraving. Create fine, detailed line work with cross-hatching, stippling, and the precise, technical appearance of traditional engraving techniques.",
        'topographic': "Transform this image into a geographic contour line map. Create elevation lines, topographic features, and the technical appearance of a geographic survey map with contour intervals and elevation data."
    }
    
    # Handle custom style with multiple styles and weights
    if style.lower() == 'custom' and isinstance(metadata, dict) and 'styles' in metadata:
        # Custom style with multiple styles
        custom_styles = metadata.get('styles', [])
        custom_weights = metadata.get('weights', [])
        style_specific_params = metadata.get('styleSpecificParams', {})
        
        if custom_styles:
            # Create a combined prompt based on selected styles and weights
            style_descriptions = []
            for i, custom_style in enumerate(custom_styles):
                weight = custom_weights[i] if i < len(custom_weights) else 100
                if custom_style in style_prompts:
                    base_style_prompt = style_prompts[custom_style]
                    
                    # Add style-specific parameters (pass metadata for helmet style)
                    enhanced_params = style_specific_params.copy()
                    enhanced_params['metadata'] = metadata
                    enhanced_prompt = addStyleSpecificParameters(custom_style, base_style_prompt, enhanced_params)
                    style_descriptions.append(f"{enhanced_prompt} (Weight: {weight}%)")
            
            if style_descriptions:
                base_prompt = f"Create a custom style that combines: {' | '.join(style_descriptions)}. Blend these styles harmoniously based on their weights."
            else:
                base_prompt = "Apply a creative and artistic transformation to this image, making it visually striking and unique while maintaining the core subject matter."
        else:
            base_prompt = "Apply a creative and artistic transformation to this image, making it visually striking and unique while maintaining the core subject matter."
    else:
        base_prompt = style_prompts.get(style.lower(), style_prompts.get('custom', "Apply a creative and artistic transformation to this image, making it visually striking and unique while maintaining the core subject matter."))
    
    # Add metadata context with enhanced text treatment
    if metadata:
        try:
            meta = json.loads(metadata)
            text_elements = []
            
            # Event name - primary text (PRESERVE EXACT SPELLING)
            if meta.get('eventName'):
                text_elements.append(f"Primary headline: '{meta['eventName']}' - make this bold, prominent, and eye-catching. CRITICAL: Use this EXACT text, do not change spelling, capitalization, or wording.")
            
            # Date - secondary text (PRESERVE EXACT FORMAT)
            if meta.get('eventDate'):
                text_elements.append(f"Date text: '{meta['eventDate']}' - display as secondary information. CRITICAL: Use this EXACT date format, do not modify.")
            
            # Location - tertiary text (PRESERVE EXACT SPELLING)
            if meta.get('eventLocation'):
                text_elements.append(f"Location: '{meta['eventLocation']}' - show as supporting text. CRITICAL: Use this EXACT text, do not change spelling or formatting.")
            
            # Score - highlight if available (PRESERVE EXACT SCORE)
            if meta.get('eventScore'):
                text_elements.append(f"Score: '{meta['eventScore']}' - make this prominent and dramatic. CRITICAL: Use this EXACT score text, do not modify numbers or team names.")
            
            # Team names if available (PRESERVE EXACT NAMES)
            if meta.get('team1') and meta.get('team2'):
                text_elements.append(f"Team names: '{meta['team1']}' vs '{meta['team2']}' - display prominently. CRITICAL: Use these EXACT team names, do not change spelling or abbreviations.")
            
            # Additional details (PRESERVE EXACT TEXT)
            if meta.get('eventDescription'):
                text_elements.append(f"Description: '{meta['eventDescription']}' - integrate as supporting text. CRITICAL: Use this EXACT text, do not modify or summarize.")
            
            # Additional text treatments
            text_treatment = meta.get('textTreatment', 'professional')
            text_style = meta.get('textStyle', 'bold')
            text_position = meta.get('textPosition', 'bottom')
            
            if text_elements:
                text_instructions = " | ".join(text_elements)
                base_prompt += f"""
                
                TEXT TREATMENT REQUIREMENTS - CRITICAL INSTRUCTIONS:
                - {text_instructions}
                - Text style: {text_style}
                - Text treatment: {text_treatment}
                - Text position: {text_position}
                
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
                
                DESIGN REQUIREMENTS:
                - Ensure all text is highly readable and properly integrated into the design
                - Use appropriate typography that matches the overall style
                - Make sure text doesn't interfere with the main visual elements
                - Apply proper contrast and shadows for text visibility
                - Maintain text hierarchy and visual impact
                """
        except Exception as e:
            print(f"Error processing metadata: {e}")
            pass
    
    # Prepend the text preservation warning to the final prompt
    final_prompt = text_preservation_warning + "\n\n" + base_prompt
    return final_prompt

def detectTeamFromMetadata(metadata):
    """Detect team information from metadata"""
    teams = []
    
    # Try to extract teams from various fields
    if isinstance(metadata, dict):
        # Check event name for team mentions
        event_name = metadata.get('eventName', '')
        if event_name:
            # Common team patterns
            team_patterns = [
                r'(\w+)\s+vs\.?\s+(\w+)',
                r'(\w+)\s+v\s+(\w+)',
                r'(\w+)\s+@\s+(\w+)',
                r'(\w+)\s+vs\s+(\w+)',
                r'(\w+)\s+-\s+(\w+)'
            ]
            
            for pattern in team_patterns:
                import re
                match = re.search(pattern, event_name, re.IGNORECASE)
                if match:
                    teams.extend([match.group(1).strip(), match.group(2).strip()])
                    break
        
        # Check score field for team names
        score = metadata.get('eventScore', '')
        if score and not teams:
            # Look for team names in score like "Chiefs 25-22 Eagles"
            score_patterns = [
                r'(\w+)\s+\d+.*?(\w+)',
                r'(\w+)\s+\d+.*?(\w+)'
            ]
            
            for pattern in score_patterns:
                import re
                match = re.search(pattern, score, re.IGNORECASE)
                if match:
                    teams.extend([match.group(1).strip(), match.group(2).strip()])
                    break
        
        # Check additional details
        description = metadata.get('eventDescription', '')
        if description and not teams:
            # Look for team mentions in description
            import re
            team_mentions = re.findall(r'\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)\b', description)
            if len(team_mentions) >= 2:
                teams = team_mentions[:2]
    
    return teams


def addStyleSpecificParameters(style, base_prompt, style_specific_params):
    """Add style-specific parameters to the base prompt"""
    enhanced_prompt = base_prompt
    
    if style == 'painterly':
        stroke_width = style_specific_params.get('painterly_stroke_width', '5')
        paint_type = style_specific_params.get('painterly_paint_type', 'oil')
        
        stroke_desc = "fine, delicate" if int(stroke_width) <= 3 else "bold, expressive" if int(stroke_width) >= 7 else "medium, visible"
        paint_desc = {
            'oil': 'oil paint with rich, creamy texture',
            'watercolor': 'watercolor with flowing, transparent washes',
            'acrylic': 'acrylic paint with vibrant, opaque colors',
            'digital': 'digital painting with smooth, blended strokes'
        }.get(paint_type, 'oil paint')
        
        enhanced_prompt += f" Use {paint_desc} with {stroke_desc} brush strokes (width: {stroke_width}/10)."
    
    elif style == 'comic-book':
        outline_thickness = style_specific_params.get('comic_outline_thickness', '3')
        halftone_density = style_specific_params.get('comic_halftone_density', '50')
        
        outline_desc = "thin, clean" if int(outline_thickness) <= 2 else "thick, bold" if int(outline_thickness) >= 6 else "medium, defined"
        halftone_desc = "sparse, subtle" if int(halftone_density) <= 30 else "dense, prominent" if int(halftone_density) >= 70 else "moderate, balanced"
        
        enhanced_prompt += f" Apply {outline_desc} black outlines and {halftone_desc} halftone dot patterns (density: {halftone_density}%)."
    
    elif style == 'video-game':
        glow_intensity = style_specific_params.get('videogame_glow_intensity', '70')
        style_era = style_specific_params.get('videogame_style_era', 'modern')
        
        glow_desc = "subtle, ambient" if int(glow_intensity) <= 30 else "intense, electric" if int(glow_intensity) >= 80 else "moderate, glowing"
        era_desc = {
            'retro': '8-bit pixel art with chunky, blocky details',
            'modern': 'high-definition with smooth, detailed graphics',
            'nextgen': '4K ultra-realistic with advanced lighting and effects'
        }.get(style_era, 'modern HD')
        
        enhanced_prompt += f" Create {era_desc} style with {glow_desc} lighting effects (intensity: {glow_intensity}%)."
    
    elif style == 'spotlight':
        intensity = style_specific_params.get('spotlight_intensity', '80')
        color = style_specific_params.get('spotlight_color', 'white')
        
        intensity_desc = "soft, diffused" if int(intensity) <= 50 else "harsh, dramatic" if int(intensity) >= 90 else "focused, bright"
        color_desc = {
            'white': 'pure white',
            'warm': 'warm, golden',
            'cool': 'cool, blue-white',
            'colored': 'dramatic colored'
        }.get(color, 'white')
        
        enhanced_prompt += f" Use {intensity_desc} {color_desc} spotlight lighting (intensity: {intensity}%)."
    
    elif style == 'fish-eye':
        distortion = style_specific_params.get('fisheye_distortion', '60')
        angle = style_specific_params.get('fisheye_angle', 'wide')
        
        distortion_desc = "subtle, natural" if int(distortion) <= 30 else "extreme, dramatic" if int(distortion) >= 80 else "moderate, noticeable"
        angle_desc = {
            'wide': 'wide-angle perspective',
            'ultra_wide': 'ultra-wide panoramic view',
            'panoramic': 'full panoramic distortion'
        }.get(angle, 'wide-angle')
        
        enhanced_prompt += f" Apply {distortion_desc} fisheye distortion with {angle_desc} (distortion: {distortion}%)."
    
    elif style == 'gradient':
        direction = style_specific_params.get('gradient_direction', 'diagonal')
        complexity = style_specific_params.get('gradient_complexity', '3')
        
        direction_desc = {
            'horizontal': 'horizontal left-to-right',
            'vertical': 'vertical top-to-bottom',
            'diagonal': 'diagonal corner-to-corner',
            'radial': 'radial center-outward'
        }.get(direction, 'diagonal')
        
        complexity_desc = "simple two-color" if int(complexity) <= 2 else "complex multi-color" if int(complexity) >= 5 else "moderate multi-tone"
        
        enhanced_prompt += f" Use {complexity_desc} {direction_desc} gradients."
    
    
    return enhanced_prompt

@app.route('/generate', methods=['POST'])
def generate_images():
    """
    This endpoint will receive image data, a style, and metadata,
    then use the Gemini API to generate a styled image.
    """
    try:
        if 'image' not in request.files:
            return jsonify({'error': 'No image provided'}), 400

        style = request.form.get('style', 'custom')
        metadata = request.form.get('metadata', '{}')
        
        file = request.files['image']
        if file.filename == '':
            return jsonify({'error': 'No image selected'}), 400
            
        # Read and process the image
        try:
            # Reset file stream position
            file.stream.seek(0)
            image = Image.open(file.stream)
            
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
        
        print(f"Received request to generate image with style: {style}")
        print(f"Metadata: {metadata}")

        # Create the prompt based on style and metadata
        prompt = create_style_prompt(style, metadata)
        
        # Initialize the Gemini model - use the correct model for image generation
        model = genai.GenerativeModel('gemini-2.5-flash-image-preview')
        
        # Generate the styled image
        try:
            print(f"Calling Gemini API with prompt: {prompt[:100]}...")
            
            # Generate the styled image
            response = model.generate_content([prompt, image])
                
            print(f"Response received: {response}")
        except Exception as e:
            print(f"Error calling Gemini API: {str(e)}")
            return jsonify({'error': f'Failed to generate image with AI: {str(e)}'}), 500
        
        generated_images = []
        
        # Process the response to extract generated images
        if hasattr(response, 'candidates') and response.candidates:
            for part in response.candidates[0].content.parts:
                print(f"Processing part: {part}")
                if hasattr(part, 'inline_data') and part.inline_data:
                    # Convert the generated image to base64 for sending to frontend
                    image_data = part.inline_data.data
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
            'message': 'Images generated successfully!',
            'style': style,
            'metadata': metadata,
            'generated_images': generated_images
        })
        
    except Exception as e:
        print(f"Error generating images: {str(e)}")
        return jsonify({'error': f'Failed to generate images: {str(e)}'}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5001)


