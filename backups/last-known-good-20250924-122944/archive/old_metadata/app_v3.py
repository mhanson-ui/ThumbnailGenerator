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

def get_optimized_style_prompt(style_name):
    """Get the optimized style prompt based on the GenerativeStylesV3 guide."""
    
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
            # Extract style name
            style_name_clean = line.replace('### **', '').replace(' Style**', '').lower().replace(' ', '-')
            current_style = style_name_clean
            current_description = []
        elif line.startswith('* [cite_start]**Core Concept:**') and current_style:
            # Extract core concept
            concept = line.replace('* [cite_start]**Core Concept:**', '').replace('[cite: ', '').split(']')[0]
            current_description.append(concept)
        elif line.startswith('* [cite_start]**Optimized Keywords:**') and current_style:
            # Extract keywords
            keywords = line.replace('* [cite_start]**Optimized Keywords:**', '').replace('[cite: ', '').split(']')[0]
            current_description.append(keywords)
            # Store the complete description
            optimized_styles[current_style] = ' '.join(current_description)
            current_style = None
            current_description = []
    
    # Fallback styles if file parsing fails
    if not optimized_styles:
        optimized_styles = {
            'video-game': "Transform this image into epic video game cover art style like Madden NFL. It's characterized by epic, dramatic lighting on the player, who is often in a dynamic action pose. The background is typically a cosmic or nebula-like space scene mixed with stadium elements. Key features include vibrant lens flares, glowing particle effects, and bold, futuristic typography for any text. Use vibrant team colors and make it look like a professional sports video game cover with hyper-realistic character render and intense action pose.",
            'comic-book': "Transform this image into a dynamic comic book superhero style with bold colors, dramatic lighting, strong contrast, and an action-packed aesthetic. Add comic book-style effects and make it look like a superhero poster. Features a halftone dot pattern (Ben-Day dots), thick black outlines around subjects, and a simplified, often cel-shaded color palette. The goal is a stylized, non-photorealistic, graphic look with vibrant colors, pop art aesthetics, and graphic novel art style.",
            'claymation': "Completely reconstruct this image as a stop-motion claymation character in the style of Laika Studios. Create a 3D clay puppet with matte plasticine texture, visible fingerprint indentations, sculpting tool marks, and realistic clay seams. Use soft, diffused lighting typical of stop-motion photography. The character should look like a hand-sculpted clay figure, not a digital filter applied to a photo. Focus on the tactile, handmade quality of clay animation.",
            'thermal': "Completely reconstruct this image as a thermal imaging visualization. Create a heat map representation using vibrant colors (reds, yellows, blues, purples) to show temperature variations. The subject should appear as glowing hot spots and cool zones, with no realistic colors - only thermal color mapping. Use scientific visualization aesthetics with Predator vision style. This should look like a thermal camera output, not a colorized photo.",
            'voxel': "Completely reconstruct this image as a voxel art scene. Build the entire composition using only 3D pixel blocks (voxels) in the style of Minecraft or Magicavoxel. Create a detailed isometric perspective with blocky, pixelated geometry. The subject should be rebuilt from scratch using voxel blocks, not filtered from a photo. Use vibrant, saturated colors typical of voxel art. This should look like a 3D pixel art render, not a pixelated photo.",
            'crystalline': "Transform this image into a crystalline sculpture with sharp, faceted surfaces like cut gemstones. Create geometric crystal facets that catch and refract light, giving the subject a prismatic, multi-faceted appearance. Use caustic lighting effects and internal glow to highlight the crystal structure. The subject should look like it's carved from a single crystal with clean, angular cuts, not like a geode formation."
        }
    
    return optimized_styles.get(style_name, "Apply a creative and artistic transformation to this image, making it visually striking and unique while maintaining the core subject matter.")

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
    
    # Add aspect ratio instruction
    aspect_ratio_instruction = """
    ASPECT RATIO PREFERENCE:
    Generate the final image in a 2:3 portrait aspect ratio (vertical orientation).
    The image should be taller than it is wide, with approximately a 2:3 width-to-height ratio.
    This format is optimal for mobile viewing, social media thumbnails, and player-focused sports content.
    Maintain the artistic integrity and visual impact of the style while working within portrait orientation.
    """
    
    # Use the optimized style prompts from GenerativeStylesV3
    base_prompt = get_optimized_style_prompt(style.lower())
    
    # Add metadata context with simplified text treatment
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
            pass
    
    # Prepend the text preservation warning and aspect ratio instruction to the final prompt
    final_prompt = text_preservation_warning + "\n\n" + aspect_ratio_instruction + "\n\n" + base_prompt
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
        
        # Initialize the Gemini model - use the correct model for image generation
        model = genai.GenerativeModel('gemini-2.5-flash-image-preview')
        
        # Generate the styled image
        try:
            print("Calling Gemini API...")
            
            # Generate the styled image
            response = model.generate_content([prompt, image])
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
            'message': 'Images generated successfully!',
            'style': style,
            'metadata': metadata,
            'generated_images': generated_images
        })
        
    except Exception as e:
        print(f"Error in generate_images: {str(e)}")
        return jsonify({'error': f'Internal server error: {str(e)}'}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5001)
