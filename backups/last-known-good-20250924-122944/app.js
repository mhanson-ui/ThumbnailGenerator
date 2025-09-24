// Initialize AOS animations
AOS.init({
    duration: 800,
    once: true
});

// Initialize Feather Icons
feather.replace();

// Global variables for style selection
let selectedStyle = null;
let selectedCustomStyles = []; // Array to hold up to 3 selected custom styles
let customStyleWeights = [100, 0, 0]; // Percentage weights for each style
let styleSlots = [null, null, null]; // Track what's in each of the 3 style slots
let slotParameters = [null, null, null]; // Store parameters for each slot independently

// Dropzone functionality
document.addEventListener('DOMContentLoaded', function() {
    // Single image upload
    const singleDropzone = document.getElementById('singleDropzone');
    const singleFileInput = document.getElementById('singleFileInput');
    const singlePreview = document.getElementById('singlePreview');
    const singlePreviewImage = document.getElementById('singlePreviewImage');
    const removeSingle = document.getElementById('removeSingle');
    
    // Batch upload
    const batchDropzone = document.getElementById('batchDropzone');
    const batchFileInput = document.getElementById('batchFileInput');
    const batchPreview = document.getElementById('batchPreview');
    
    // Handle single image upload
    singleDropzone.addEventListener('click', () => singleFileInput.click());
    
    singleFileInput.addEventListener('change', function(e) {
        if (e.target.files.length) {
            const file = e.target.files[0];
            const reader = new FileReader();
            
            reader.onload = function(event) {
                singlePreviewImage.src = event.target.result;
                singlePreview.classList.remove('hidden');
                singleDropzone.classList.add('hidden');
            };
            
            reader.readAsDataURL(file);
        }
    });
    
    removeSingle.addEventListener('click', function() {
        singleFileInput.value = '';
        singlePreview.classList.add('hidden');
        singleDropzone.classList.remove('hidden');
    });
    
    // Handle batch upload
    batchDropzone.addEventListener('click', () => batchFileInput.click());
    
    batchFileInput.addEventListener('change', function(e) {
        if (e.target.files.length) {
            batchPreview.innerHTML = '';
            batchPreview.classList.remove('hidden');
            batchDropzone.classList.add('hidden');
            
            Array.from(e.target.files).forEach(file => {
                const reader = new FileReader();
                
                reader.onload = function(event) {
                    const imgContainer = document.createElement('div');
                    imgContainer.className = 'relative';
                    
                    const img = document.createElement('img');
                    img.src = event.target.result;
                    img.className = 'w-full h-20 object-cover rounded preview-image';
                    
                    const removeBtn = document.createElement('button');
                    removeBtn.className = 'absolute top-1 right-1 bg-white rounded-full p-1 shadow-sm';
                    removeBtn.innerHTML = '<i data-feather="x" class="w-3 h-3 text-red-500"></i>';
                    removeBtn.onclick = function() {
                        imgContainer.remove();
                        if (batchPreview.children.length === 0) {
                            batchPreview.classList.add('hidden');
                            batchDropzone.classList.remove('hidden');
                        }
                    };
                    
                    imgContainer.appendChild(img);
                    imgContainer.appendChild(removeBtn);
                    batchPreview.appendChild(imgContainer);
                };
                
                reader.readAsDataURL(file);
            });
        }
    });
    
    // Drag and drop functionality
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        [singleDropzone, batchDropzone].forEach(dropzone => {
            dropzone.addEventListener(eventName, preventDefaults, false);
        });
    });
    
    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }
    
    ['dragenter', 'dragover'].forEach(eventName => {
        [singleDropzone, batchDropzone].forEach(dropzone => {
            dropzone.addEventListener(eventName, highlight, false);
        });
    });
    
    ['dragleave', 'drop'].forEach(eventName => {
        [singleDropzone, batchDropzone].forEach(dropzone => {
            dropzone.addEventListener(eventName, unhighlight, false);
        });
    });
    
    function highlight(e) {
        e.currentTarget.classList.add('active');
    }
    
    function unhighlight(e) {
        e.currentTarget.classList.remove('active');
    }
    
    // Handle drop
    [singleDropzone, batchDropzone].forEach(dropzone => {
        dropzone.addEventListener('drop', handleDrop, false);
    });
    
    function handleDrop(e) {
        const dt = e.dataTransfer;
        const files = dt.files;
        const isSingle = e.currentTarget.id === 'singleDropzone';
        
        if (isSingle && files.length) {
            singleFileInput.files = files;
            const event = new Event('change');
            singleFileInput.dispatchEvent(event);
        } else if (!isSingle && files.length) {
            batchFileInput.files = files;
            const event = new Event('change');
            batchFileInput.dispatchEvent(event);
        }
    }
    
            // Generate button click
            document.getElementById('generateBtn').addEventListener('click', async function() {
                const generateBtn = document.getElementById('generateBtn');
                const originalText = generateBtn.textContent;
                
                // Show loading state
                generateBtn.textContent = 'Generating...';
                generateBtn.disabled = true;
                
                try {
                    // Get the selected image
                    const singleFile = singleFileInput.files[0];
                    const batchFiles = batchFileInput.files;
                    
                    if (!singleFile && (!batchFiles || batchFiles.length === 0)) {
                        alert('Please upload an image first');
                        return;
                    }
                    
                    // Determine which images to process
                    const imagesToProcess = singleFile ? [singleFile] : Array.from(batchFiles);
                    
                    // Get metadata
                    // Get selected text type and content
                    const textType = document.querySelector('input[name="textType"]:checked').value;
                    let textContent = '';
                    
                    if (textType === 'scores') {
                        textContent = document.getElementById('teamScores').value;
                    } else {
                        textContent = document.getElementById('highlightDescription').value;
                    }
                    
                    const metadata = {
                        textType: textType,
                        textContent: textContent,
                        // Text treatment controls
                        textStyle: document.getElementById('textStyle').value,
                        textTreatment: document.getElementById('textTreatment').value,
                        textPosition: document.getElementById('textPosition').value,
                    };
                    
                    // Check if a style is selected
                    if (!selectedStyle) {
                        alert('Please select a style first');
                        return;
                    }
                    
                    // Show results section
                    document.getElementById('resultsSection').classList.remove('hidden');
                    document.getElementById('resultsSection').scrollIntoView({ behavior: 'smooth' });
                    
                    const resultsContainer = document.querySelector('#resultsSection .grid');
                    resultsContainer.innerHTML = '<div class="col-span-full text-center py-8"><div class="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div><p class="mt-4 text-gray-600">Generating images...</p></div>';
                    
                    // Process all images
                    let processedImages = 0;
                    const totalImages = imagesToProcess.length;
                    let allGeneratedImages = [];
                    
                    for (const imageFile of imagesToProcess) {
                        try {
                            // Update progress
                            resultsContainer.innerHTML = `<div class="col-span-full text-center py-8"><div class="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div><p class="mt-4 text-gray-600">Generating image ${processedImages + 1} of ${totalImages}...</p></div>`;
                            
                            // Generate image with selected style
                            const formData = new FormData();
                            formData.append('image', imageFile);
                    
                            // Handle custom style with multiple styles
                            if (selectedStyle === 'custom' && selectedCustomStyles.length > 0) {
                                formData.append('style', 'custom');
                                // Add custom style data to metadata
                                metadata.styles = selectedCustomStyles;
                                metadata.weights = customStyleWeights;
                                
                                // Add style-specific parameters
                                const styleSpecificParams = {};
                                selectedCustomStyles.forEach(style => {
                                    const params = getStyleSpecificParams(style);
                                    params.forEach(param => {
                                        const element = document.getElementById(param.id);
                                        if (element) {
                                            styleSpecificParams[param.id] = element.value;
                                        }
                                    });
                                });
                                metadata.styleSpecificParams = styleSpecificParams;
                            } else {
                                formData.append('style', selectedStyle);
                            }
                            
                            // Add slot-specific parameters for all slots
                            metadata.slotParameters = slotParameters;
                            
                            formData.append('metadata', JSON.stringify(metadata));
                            
                            const response = await fetch('http://localhost:5001/generate', {
                                method: 'POST',
                                body: formData
                            });
                            
                            if (!response.ok) {
                                throw new Error(`HTTP error! status: ${response.status}`);
                            }
                            
                            const result = await response.json();
                            const generatedImages = result.generated_images || [];
                            
                            // Add to all generated images with image identifier
                            generatedImages.forEach((img, imgIndex) => {
                                allGeneratedImages.push({
                                    ...img,
                                    sourceImageIndex: processedImages,
                                    sourceImageName: imageFile.name,
                                    generatedIndex: imgIndex
                                });
                            });
                            
                            processedImages++;
                            
                        } catch (error) {
                            console.error(`Error processing image ${processedImages + 1}:`, error);
                            processedImages++;
                        }
                    }
                    
                    // Display all results
                    resultsContainer.innerHTML = '';
                    
                    if (allGeneratedImages.length === 0) {
                        resultsContainer.innerHTML = '<div class="col-span-full text-center py-8 text-red-600">No images were generated. Please try again.</div>';
                    } else {
                        allGeneratedImages.forEach((img, index) => {
                            const resultCard = document.createElement('div');
                            resultCard.className = 'result-card bg-white rounded-lg shadow-md overflow-hidden';
                            
                            const cardBody = document.createElement('div');
                            cardBody.className = 'p-4';
                            
                            const title = document.createElement('h3');
                            title.className = 'text-lg font-semibold text-gray-800 mb-2';
                            
                            // Show source image info for batch uploads
                            if (totalImages > 1) {
                                title.innerHTML = `
                                    <div class="text-sm text-gray-500 mb-1">Source: ${img.sourceImageName}</div>
                                    <div>${img.name}</div>
                                `;
                            } else {
                                title.textContent = img.name;
                            }
                            
                            // Create 2:3 aspect ratio image container
                            const imageContainer = document.createElement('div');
                            imageContainer.className = 'relative';
                            
                            const imgElement = document.createElement('img');
                            imgElement.src = img.data;
                            imgElement.className = 'result-image';
                            imgElement.alt = img.name;
                            
                            const hoverOverlay = document.createElement('div');
                            hoverOverlay.className = 'hover-overlay';
                            
                            const hoverImage = document.createElement('img');
                            hoverImage.src = img.data;
                            hoverImage.className = 'hover-image';
                            hoverImage.alt = img.name;
                            
                            hoverOverlay.appendChild(hoverImage);
                            imageContainer.appendChild(imgElement);
                            imageContainer.appendChild(hoverOverlay);
                            cardBody.appendChild(title);
                            cardBody.appendChild(imageContainer);
                            
                            const downloadBtn = document.createElement('button');
                            downloadBtn.className = 'mt-3 px-4 py-2 bg-indigo-600 text-white rounded-md text-sm font-medium hover:bg-indigo-700 transition-colors w-full';
                            downloadBtn.innerHTML = '<i data-feather="download" class="w-4 h-4 mr-2 inline"></i> Download';
                            downloadBtn.onclick = () => {
                                const link = document.createElement('a');
                                link.href = img.data;
                                link.download = `${img.name.replace(' ', '_')}_${index + 1}.png`;
                                link.click();
                            };
                            
                            cardBody.appendChild(downloadBtn);
                            resultCard.appendChild(cardBody);
                            
                            // Add pan functionality to the hover image
                            const panImage = resultCard.querySelector('.hover-image');
                            const panContainer = resultCard.querySelector('.result-card');
                            
                            if (panImage && panContainer) {
                                let isHovering = false;
                                
                                panContainer.addEventListener('mouseenter', () => {
                                    isHovering = true;
                                });
                                
                                panContainer.addEventListener('mouseleave', () => {
                                    isHovering = false;
                                    panImage.style.transform = 'scale(1) translate(0, 0)';
                                });
                                
                                panContainer.addEventListener('mousemove', (e) => {
                                    if (!isHovering) return;
                                    
                                    const rect = panContainer.getBoundingClientRect();
                                    const x = e.clientX - rect.left;
                                    const y = e.clientY - rect.top;
                                    
                                    // Calculate pan offset to cover the entire image
                                    const scale = 2.5; // Scale up more to show full image when panning
                                    const panX = (x / rect.width - 0.5) * 0.8; // 80% pan range for full coverage
                                    const panY = (y / rect.height - 0.5) * 0.8;
                                    
                                    // Apply transform with zoom and pan to see entire image
                                    panImage.style.transform = `scale(${scale}) translate(${panX * 100}px, ${panY * 100}px)`;
                                });
                            }
                            
                            resultsContainer.appendChild(resultCard);
                        });
                    }
                    
                    // Refresh feather icons
                    feather.replace();
                    
                } catch (error) {
                    console.error('Error generating images:', error);
                    alert('Error generating images. Please make sure the backend server is running and try again.');
                } finally {
                    // Reset button state
                    generateBtn.textContent = originalText;
                    generateBtn.disabled = false;
                }
            });
            
            // Test All Styles button click
            document.getElementById('testAllStylesBtn').addEventListener('click', testAllStyles);
            
            // Download All button click
            document.getElementById('downloadAllBtn').addEventListener('click', downloadAllImages);
            
            
            // Text input field switching
            setupTextInputSwitching();
            
            // Initialize style slots
            setTimeout(() => {
                initializeStyleSlots();
            }, 100);
        });

// Custom Style Modal Functions
function openCustomStyleModal() {
    document.getElementById('customStyleModal').classList.remove('hidden');
    document.body.style.overflow = 'hidden';
}

function closeCustomStyleModal() {
    document.getElementById('customStyleModal').classList.add('hidden');
    document.body.style.overflow = 'auto';
}

// This function is deprecated - use toggleStylePreset instead

function applyCustomStyle() {
    if (selectedCustomStyles.length === 0) {
        alert('Please select at least one style first');
        return;
    }
    
    // Update the selected style display
    const styleNames = {
        'video-game': 'Video Game Style',
        'gradient': 'Gradient Style',
        'hi-contrast': 'Hi Contrast Style',
        'comic-book': 'Comic Book Style',
        'spotlight': 'Spotlight Style',
        'players-only': 'Players Only Style',
        'painterly': 'Painterly Style',
        'sportsnet': 'SportsNet Style',
        'black-white': 'Black & White Style',
        'fish-eye': 'Fish Eye Style',
        'helmet': 'Helmet Focus Style',
        'players-graphic': 'Players Graphic Style'
    };
    
    selectedStyle = 'custom';
    const customStyleNames = selectedCustomStyles.map(style => 
        style.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())
    ).join(' + ');
    document.getElementById('selectedStyleName').textContent = `Custom: ${customStyleNames}`;
    document.getElementById('selectedStyle').classList.remove('hidden');
    
    closeCustomStyleModal();
}

function selectStyle(style) {
    selectedStyle = style;
    
    // Only clear custom styles if selecting a single style (not custom)
    if (style !== 'custom') {
        selectedCustomStyles = [];
        customStyleWeights = [100, 0, 0];
        
        // Clear all custom style selections
        document.querySelectorAll('.style-preset').forEach(preset => {
            preset.classList.remove('selected');
        });
    }
    
    const styleNames = {
        'magazine': 'Magazine Style',
        'comic': 'Comic Book Style',
        'espn': 'ESPN Style'
    };
    
    document.getElementById('selectedStyleName').textContent = styleNames[style] || style;
    document.getElementById('selectedStyle').classList.remove('hidden');
}

// Custom Style Modal Functions
function openCustomStyleModal() {
    document.getElementById('customStyleModal').classList.remove('hidden');
    updateSelectedStylesDisplay();
    updateStyleSpecificParams();
    
}

function closeCustomStyleModal() {
    document.getElementById('customStyleModal').classList.add('hidden');
}

function toggleStylePreset(style) {
    const presetElement = document.querySelector(`[data-style="${style}"]`);
    
    if (!presetElement) {
        console.error('Style element not found:', style);
        return;
    }
    
    const isSelected = presetElement.classList.contains('selected');
    
    if (isSelected) {
        // Remove from selection
        presetElement.classList.remove('selected');
        const index = selectedCustomStyles.indexOf(style);
        if (index > -1) {
            selectedCustomStyles.splice(index, 1);
            customStyleWeights.splice(index, 1);
        }
    } else {
        // Add to selection (max 3)
        if (selectedCustomStyles.length >= 3) {
            alert('You can select up to 3 styles maximum');
            return;
        }
        
        presetElement.classList.add('selected');
        selectedCustomStyles.push(style);
        
        // Initialize weight (distribute evenly)
        if (selectedCustomStyles.length === 1) {
            customStyleWeights = [100, 0, 0];
        } else if (selectedCustomStyles.length === 2) {
            customStyleWeights = [50, 50, 0];
        } else if (selectedCustomStyles.length === 3) {
            customStyleWeights = [33, 33, 34];
        }
    }
    
    // Add a small delay to ensure DOM is ready
    setTimeout(() => {
        updateSelectedStylesDisplay();
        updateStyleSpecificParams();
    }, 100);
}

function updateSelectedStylesDisplay() {
    const list = document.getElementById('selectedStylesList');
    
    if (!list) {
        console.error('Required DOM elements not found!');
        return;
    }
    
    if (selectedCustomStyles.length === 0) {
        list.innerHTML = '<p class="text-sm text-gray-500 text-center">No styles selected</p>';
        updateStyleSpecificParams();
        return;
    }
    list.innerHTML = '';
    
    selectedCustomStyles.forEach((style, index) => {
        const styleDiv = document.createElement('div');
        styleDiv.className = 'bg-gray-50 p-4 rounded-lg';
        styleDiv.innerHTML = `
            <div class="flex items-center justify-between mb-2">
                <h4 class="font-medium text-gray-800">${style.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}</h4>
                <button onclick="removeStyle('${style}')" class="text-red-500 hover:text-red-700">
                    <i data-feather="x" class="w-4 h-4"></i>
                </button>
            </div>
            <div class="flex items-center space-x-4">
                <label class="text-sm text-gray-600">Weight:</label>
                <input type="range" 
                       min="0" 
                       max="100" 
                       value="${customStyleWeights[index]}" 
                       onchange="updateWeight(${index}, this.value)"
                       class="flex-1">
                <span class="text-sm font-medium text-gray-800 w-12">${customStyleWeights[index]}%</span>
            </div>
        `;
        list.appendChild(styleDiv);
    });
    
    // Update style-specific parameters
    updateStyleSpecificParams();
    
    // Re-initialize feather icons
    feather.replace();
}

function updateStyleSpecificParams() {
    const paramsContainer = document.getElementById('styleSpecificParamsContainer');
    const paramsContent = document.getElementById('styleSpecificParams');
    
    if (selectedCustomStyles.length === 0) {
        paramsContainer.style.display = 'none';
        return;
    }
    
    paramsContainer.style.display = 'block';
    paramsContent.innerHTML = '';
    
    // Get unique styles that have specific parameters
    const stylesWithParams = selectedCustomStyles.filter(style => getStyleSpecificParams(style).length > 0);
    
    if (stylesWithParams.length === 0) {
        paramsContent.innerHTML = '<p class="text-gray-500 text-center py-4">No style-specific parameters available for selected styles.</p>';
        return;
    }
    
    stylesWithParams.forEach((style, index) => {
        const styleParams = getStyleSpecificParams(style);
        const styleDiv = document.createElement('div');
        styleDiv.className = 'bg-white border border-gray-200 rounded-lg p-4 mb-4';
        styleDiv.innerHTML = `
            <h4 class="font-semibold text-gray-800 mb-3">${style.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())} Parameters</h4>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                ${styleParams.map(param => `
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">${param.label}</label>
                        ${param.type === 'range' ? `
                            <input type="range" 
                                   id="${param.id}" 
                                   min="${param.min}" 
                                   max="${param.max}" 
                                   value="${param.default}" 
                                   class="w-full">
                            <div class="flex justify-between text-xs text-gray-500 mt-1">
                                <span>${param.labels[0]}</span>
                                <span>${param.labels[1]}</span>
                            </div>
                        ` : `
                            <select id="${param.id}" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500">
                                ${param.options.map(option => `
                                    <option value="${option.value}" ${option.value === param.default ? 'selected' : ''}>${option.label}</option>
                                `).join('')}
                            </select>
                        `}
                    </div>
                `).join('')}
            </div>
        `;
        paramsContent.appendChild(styleDiv);
    });
}

function getStyleSpecificParams(style) {
    const styleParams = {
        'video-game': [
            {
                id: 'videogame_background_theme',
                label: 'Background Theme',
                type: 'select',
                default: 'cosmic nebula',
                options: [
                    { value: 'cosmic nebula', label: 'Cosmic Nebula' },
                    { value: 'fiery stadium', label: 'Fiery Stadium' },
                    { value: 'cyberpunk city', label: 'Cyberpunk City' }
                ]
            }
        ],
        'gradient': [
            {
                id: 'gradient_color_1',
                label: 'Gradient Color 1',
                type: 'text',
                default: '#0053DE',
                placeholder: '#0053DE'
            },
            {
                id: 'gradient_color_2',
                label: 'Gradient Color 2',
                type: 'text',
                default: '#C8102E',
                placeholder: '#C8102E'
            }
        ],
        'hi-contrast': [
            {
                id: 'hicontrast_intensity',
                label: 'Contrast Intensity',
                type: 'select',
                default: 'standard',
                options: [
                    { value: 'standard', label: 'Standard' },
                    { value: 'cinematic', label: 'Cinematic' },
                    { value: 'extreme', label: 'Extreme' }
                ]
            }
        ],
        'comic-book': [
            {
                id: 'comic_era',
                label: 'Comic Era',
                type: 'select',
                default: 'modern superhero',
                options: [
                    { value: 'modern superhero', label: 'Modern Superhero' },
                    { value: 'golden age', label: 'Golden Age' },
                    { value: 'manga', label: 'Manga' }
                ]
            }
        ],
        'spotlight': [
            {
                id: 'spotlight_light_direction',
                label: 'Light Direction',
                type: 'select',
                default: 'overhead',
                options: [
                    { value: 'overhead', label: 'Overhead' },
                    { value: 'side', label: 'Side' },
                    { value: 'front-facing', label: 'Front-Facing' }
                ]
            }
        ],
        'players-only': [
            {
                id: 'players_background_elements',
                label: 'Background Elements',
                type: 'select',
                default: 'none',
                options: [
                    { value: 'none', label: 'None (Clean)' },
                    { value: 'team logos and abstract shapes', label: 'Team Logos & Abstract Shapes' }
                ]
            }
        ],
        'players-graphic': [
            {
                id: 'players_background_elements',
                label: 'Background Elements',
                type: 'select',
                default: 'team logos and abstract shapes',
                options: [
                    { value: 'none', label: 'None (Clean)' },
                    { value: 'team logos and abstract shapes', label: 'Team Logos & Abstract Shapes' }
                ]
            }
        ],
        'painterly': [
            {
                id: 'painterly_artist_style',
                label: 'Artist Style',
                type: 'select',
                default: 'Rembrandt',
                options: [
                    { value: 'Van Gogh', label: 'Van Gogh' },
                    { value: 'Rembrandt', label: 'Rembrandt' },
                    { value: 'Monet', label: 'Monet' }
                ]
            }
        ],
        'sportsnet': [
            {
                id: 'sportsnet_network_brand',
                label: 'Network Brand',
                type: 'select',
                default: 'ESPN',
                options: [
                    { value: 'ESPN', label: 'ESPN' },
                    { value: 'Fox Sports', label: 'Fox Sports' },
                    { value: 'Sky Sports', label: 'Sky Sports' }
                ]
            }
        ],
        'black-white': [
            {
                id: 'blackwhite_grain_intensity',
                label: 'Grain Intensity',
                type: 'select',
                default: 'medium',
                options: [
                    { value: 'low', label: 'Low' },
                    { value: 'medium', label: 'Medium' },
                    { value: 'heavy', label: 'Heavy' }
                ]
            }
        ],
        'fish-eye': [
            {
                id: 'fisheye_distortion_level',
                label: 'Distortion Level',
                type: 'select',
                default: 'standard',
                options: [
                    { value: 'standard', label: 'Standard' },
                    { value: 'extreme circular', label: 'Extreme Circular' }
                ]
            }
        ],
        'holographic': [
            {
                id: 'holographic_hologram_color',
                label: 'Hologram Color',
                type: 'select',
                default: 'glowing blue',
                options: [
                    { value: 'glowing blue', label: 'Glowing Blue' },
                    { value: 'glitching red alert', label: 'Glitching Red Alert' }
                ]
            }
        ],
        'liquid-metal': [
            {
                id: 'liquidmetal_metal_type',
                label: 'Metal Type',
                type: 'select',
                default: 'chrome',
                options: [
                    { value: 'chrome', label: 'Chrome' },
                    { value: 'gold', label: 'Gold' },
                    { value: 'molten copper', label: 'Molten Copper' }
                ]
            }
        ],
        'layered-papercraft': [
            {
                id: 'papercraft_paper_style',
                label: 'Paper Style',
                type: 'select',
                default: 'matte cardstock',
                options: [
                    { value: 'matte cardstock', label: 'Matte Cardstock' },
                    { value: 'colored construction paper', label: 'Colored Construction Paper' },
                    { value: 'white paper', label: 'White Paper' }
                ]
            }
        ],
        'tapestry': [
            {
                id: 'tapestry_era',
                label: 'Tapestry Era',
                type: 'select',
                default: 'medieval',
                options: [
                    { value: 'medieval', label: 'Medieval' },
                    { value: 'norse', label: 'Norse' },
                    { value: 'modern', label: 'Modern' }
                ]
            }
        ],
        'thermal': [
            {
                id: 'thermal_color_scheme',
                label: 'Color Scheme',
                type: 'select',
                default: 'classic heat map',
                options: [
                    { value: 'classic heat map', label: 'Classic Heat Map' },
                    { value: 'predator vision', label: 'Predator Vision' },
                    { value: 'psychedelic', label: 'Psychedelic' }
                ]
            }
        ],
        'light-trails': [
            {
                id: 'lighttrails_trail_color',
                label: 'Trail Color',
                type: 'select',
                default: 'vivid neon',
                options: [
                    { value: 'vivid neon', label: 'Vivid Neon' },
                    { value: 'white light', label: 'White Light' },
                    { value: 'team colors', label: 'Team Colors' }
                ]
            }
        ],
        'neon-noir': [
            {
                id: 'neonnoir_neon_color_1',
                label: 'Primary Neon Color',
                type: 'text',
                default: 'cyberpunk pink',
                placeholder: 'cyberpunk pink'
            },
            {
                id: 'neonnoir_neon_color_2',
                label: 'Secondary Neon Color',
                type: 'text',
                default: 'electric cyan',
                placeholder: 'electric cyan'
            }
        ],
        'risograph': [
            {
                id: 'risograph_color_1',
                label: 'First Ink Color',
                type: 'select',
                default: 'red',
                options: [
                    { value: 'red', label: 'Red' },
                    { value: 'blue', label: 'Blue' },
                    { value: 'green', label: 'Green' },
                    { value: 'black', label: 'Black' }
                ]
            },
            {
                id: 'risograph_color_2',
                label: 'Second Ink Color',
                type: 'select',
                default: 'blue',
                options: [
                    { value: 'red', label: 'Red' },
                    { value: 'blue', label: 'Blue' },
                    { value: 'green', label: 'Green' },
                    { value: 'black', label: 'Black' }
                ]
            }
        ],
        'double-exposure': [
            {
                id: 'doubleexposure_overlay_subject',
                label: 'Overlay Subject',
                type: 'text',
                default: 'New York City skyline',
                placeholder: 'New York City skyline'
            }
        ],
        'ukiyo-e': [
            {
                id: 'ukiyoe_artist_style',
                label: 'Artist Style',
                type: 'select',
                default: 'Hokusai',
                options: [
                    { value: 'Hokusai', label: 'Hokusai' },
                    { value: 'Hiroshige', label: 'Hiroshige' }
                ]
            }
        ],
        'art-deco': [
            {
                id: 'artdeco_material_palette',
                label: 'Material Palette',
                type: 'select',
                default: 'gold and black',
                options: [
                    { value: 'gold and black', label: 'Gold and Black' },
                    { value: 'silver and navy', label: 'Silver and Navy' }
                ]
            }
        ],
        'stained-glass': [
            {
                id: 'stainedglass_style',
                label: 'Glass Style',
                type: 'select',
                default: 'Gothic cathedral',
                options: [
                    { value: 'Gothic cathedral', label: 'Gothic Cathedral' },
                    { value: 'Art Nouveau', label: 'Art Nouveau' },
                    { value: 'modern abstract', label: 'Modern Abstract' }
                ]
            }
        ],
        'blueprint': [
            {
                id: 'blueprint_background_color',
                label: 'Background Color',
                type: 'select',
                default: 'cyanotype blue',
                options: [
                    { value: 'cyanotype blue', label: 'Cyanotype Blue' },
                    { value: 'black', label: 'Black' },
                    { value: 'white', label: 'White' }
                ]
            }
        ],
        'glitch': [
            {
                id: 'glitch_intensity',
                label: 'Glitch Intensity',
                type: 'select',
                default: 'heavy',
                options: [
                    { value: 'subtle', label: 'Subtle' },
                    { value: 'heavy', label: 'Heavy' },
                    { value: 'total corruption', label: 'Total Corruption' }
                ]
            }
        ],
        'voxel': [
            {
                id: 'voxel_environment_theme',
                label: 'Environment Theme',
                type: 'select',
                default: 'classic Minecraft overworld',
                options: [
                    { value: 'classic Minecraft overworld', label: 'Classic Minecraft Overworld' },
                    { value: 'fantasy castle', label: 'Fantasy Castle' },
                    { value: 'sci-fi moon base', label: 'Sci-Fi Moon Base' }
                ]
            }
        ],
        'retrofuturism': [
            {
                id: 'retrofuturism_era',
                label: 'Era Style',
                type: 'select',
                default: '1950s Atom Punk',
                options: [
                    { value: '1950s Atom Punk', label: '1950s Atom Punk' },
                    { value: '1980s synthwave', label: '1980s Synthwave' },
                    { value: 'Victorian steampunk', label: 'Victorian Steampunk' }
                ]
            }
        ],
        'ink-splatter': [
            {
                id: 'inksplatter_accent_color',
                label: 'Accent Color',
                type: 'select',
                default: 'none',
                options: [
                    { value: 'none', label: 'None' },
                    { value: 'a single red stamp', label: 'Single Red Stamp' },
                    { value: 'gold leaf', label: 'Gold Leaf' }
                ]
            }
        ],
        'engraving': [
            {
                id: 'engraving_medium',
                label: 'Engraving Medium',
                type: 'select',
                default: 'steel plate',
                options: [
                    { value: 'steel plate', label: 'Steel Plate' },
                    { value: 'banknote paper', label: 'Banknote Paper' },
                    { value: 'woodcut', label: 'Woodcut' }
                ]
            }
        ],
        'topographic': [
            {
                id: 'topographic_line_color_style',
                label: 'Line Color Style',
                type: 'select',
                default: 'monochromatic black',
                options: [
                    { value: 'monochromatic black', label: 'Monochromatic Black' },
                    { value: 'earth tones', label: 'Earth Tones' },
                    { value: 'digital blue', label: 'Digital Blue' }
                ]
            }
        ],
        'crystalline': [
            {
                id: 'crystalline_crystal_type',
                label: 'Crystal Type',
                type: 'select',
                default: 'raw quartz',
                options: [
                    { value: 'raw quartz', label: 'Raw Quartz' },
                    { value: 'amethyst geode', label: 'Amethyst Geode' },
                    { value: 'blue agate', label: 'Blue Agate' }
                ]
            }
        ],
        'claymation': [
            {
                id: 'claymation_clay_color_style',
                label: 'Clay Color Style',
                type: 'select',
                default: 'full color',
                options: [
                    { value: 'full color', label: 'Full Color' },
                    { value: 'monochromatic terracotta', label: 'Monochromatic Terracotta' }
                ]
            }
        ]
    };
    
    return styleParams[style] || [];
}

function removeStyle(style) {
    const presetElement = document.querySelector(`[data-style="${style}"]`);
    presetElement.classList.remove('selected');
    
    const index = selectedCustomStyles.indexOf(style);
    if (index > -1) {
        selectedCustomStyles.splice(index, 1);
        customStyleWeights.splice(index, 1);
    }
    
    updateSelectedStylesDisplay();
}

function updateWeight(index, value) {
    customStyleWeights[index] = parseInt(value);
    updateSelectedStylesDisplay();
}


function applyCustomStyle() {
    if (selectedCustomStyles.length === 0) {
        alert('Please select at least one style');
        return;
    }
    
    // Get general adjustment values
    const colorVibrancy = document.getElementById('colorVibrancy').value;
    const lightingIntensity = document.getElementById('lightingIntensity').value;
    const contrastLevel = document.getElementById('contrastLevel').value;
    const overallMood = document.getElementById('overallMood').value;
    
    // Collect style-specific parameters
    const styleSpecificParams = {};
    selectedCustomStyles.forEach(style => {
        const params = getStyleSpecificParams(style);
        params.forEach(param => {
            const element = document.getElementById(param.id);
            if (element) {
                styleSpecificParams[param.id] = element.value;
            }
        });
    });
    
    // Create custom style object
    const customStyle = {
        styles: selectedCustomStyles,
        weights: customStyleWeights,
        adjustments: {
            colorVibrancy: parseInt(colorVibrancy),
            lightingIntensity: parseInt(lightingIntensity),
            contrastLevel: parseInt(contrastLevel),
            overallMood: overallMood
        },
        styleSpecificParams: styleSpecificParams
    };
    
    // Check if we're adding to a specific slot
    if (window.currentSlotIndex !== undefined) {
        // Store slot index before clearing it
        const slotNumber = window.currentSlotIndex + 1;
        const slotIndex = window.currentSlotIndex;
        
        // Save parameters to the specific slot
        saveParametersToSlot(slotIndex);
        
        // Add all selected styles to the current slot
        const slot = document.querySelector(`[data-slot="${slotNumber}"]`);
        addStylesToSlot(slot, selectedCustomStyles, slotIndex);
        
        // Clear the current slot index
        window.currentSlotIndex = undefined;
        
        // Close modal
        closeCustomStyleModal();
        
        // Show success message
        const styleNames = selectedCustomStyles.map(style => style.replace('-', ' ')).join(', ');
        alert(`Updated ${styleNames} in slot ${slotNumber}`);
    } else {
        // Original custom style behavior (for backward compatibility)
        selectedStyle = 'custom';
        
        // Update selected style display
        const customStyleNames = selectedCustomStyles.map(style => 
            style.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())
        ).join(' + ');
        document.getElementById('selectedStyleName').textContent = `Custom: ${customStyleNames}`;
        document.getElementById('selectedStyle').classList.remove('hidden');
        
        // Close modal
        closeCustomStyleModal();
    }
}

// Test All Styles Function
async function testAllStyles() {
    const singleFileInput = document.getElementById('singleFileInput');
    const batchFileInput = document.getElementById('batchFileInput');
    const testAllBtn = document.getElementById('testAllStylesBtn');
    const testAllText = document.getElementById('testAllText');
    const testAllSpinner = document.getElementById('testAllSpinner');
    const resultsSection = document.getElementById('resultsSection');
    const resultsGrid = document.getElementById('resultsGrid');
    
    // Check if any images are uploaded
    const singleFile = singleFileInput.files[0];
    const batchFiles = batchFileInput.files;
    
    if (!singleFile && batchFiles.length === 0) {
        alert('Please upload at least one image first');
        return;
    }
    
    // Determine which images to process
    const imagesToProcess = singleFile ? [singleFile] : Array.from(batchFiles);
    
    // Get all available styles
    const allStyles = [
        'video-game', 'gradient', 'hi-contrast', 'comic-book', 'spotlight', 
        'players-only', 'painterly', 'sportsnet', 'black-white', 'fish-eye', 
        'helmet-treatments', 'holographic', 'liquid-metal', 'layered-papercraft', 
        'crystalline', 'claymation', 'tapestry', 'thermal', 'light-trails', 
        'neon-noir', 'risograph', 'double-exposure', 'ukiyo-e', 'art-deco', 
        'stained-glass', 'blueprint', 'glitch', 'voxel', 'retrofuturism', 
        'ink-splatter', 'engraving', 'topographic', 'fubo'
    ];
    
    // Show loading state
    testAllBtn.disabled = true;
    const imageCount = imagesToProcess.length;
    const styleCount = allStyles.length;
    testAllText.textContent = `Testing ${imageCount} image${imageCount > 1 ? 's' : ''} × ${styleCount} styles...`;
    testAllSpinner.classList.remove('hidden');
    
    // Clear previous results
    resultsGrid.innerHTML = '';
    resultsSection.classList.remove('hidden');
    
    // Collect metadata
    // Get selected text type and content
    const textType = document.querySelector('input[name="textType"]:checked').value;
    let textContent = '';
    
    if (textType === 'scores') {
        textContent = document.getElementById('teamScores').value;
    } else {
        textContent = document.getElementById('highlightDescription').value;
    }
    
    const metadata = {
        textType: textType,
        textContent: textContent,
        // Text treatment controls
        textStyle: document.getElementById('textStyle').value,
        textTreatment: document.getElementById('textTreatment').value,
        textPosition: document.getElementById('textPosition').value,
        slotParameters: slotParameters
    };
    
    let completedTasks = 0;
    const totalTasks = allStyles.length * imagesToProcess.length;
    
    // Process each image with each style
    for (let imageIndex = 0; imageIndex < imagesToProcess.length; imageIndex++) {
        const imageFile = imagesToProcess[imageIndex];
        for (let styleIndex = 0; styleIndex < allStyles.length; styleIndex++) {
            const style = allStyles[styleIndex];
            try {
                const currentTask = completedTasks + 1;
                console.log(`Processing Image ${imageIndex + 1}/${imagesToProcess.length}: ${imageFile.name} with Style ${styleIndex + 1}/${allStyles.length}: ${style} (Task ${currentTask}/${totalTasks})`);
                
                const formData = new FormData();
                formData.append('image', imageFile);
                formData.append('style', style);
                formData.append('metadata', JSON.stringify(metadata));
                
                const response = await fetch('http://localhost:5001/generate', {
                    method: 'POST',
                    body: formData
                });
                
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                
                const data = await response.json();
                
                if (data.generated_images && data.generated_images.length > 0) {
                    // Create result card for this style and image
                    const resultCard = document.createElement('div');
                    resultCard.className = 'result-card bg-white rounded-lg shadow-md overflow-hidden';
                    
                    // Show image name for batch uploads
                    const imageName = imagesToProcess.length > 1 ? 
                        `<p class="text-sm text-gray-500 mb-1">Image ${imageIndex + 1}: ${imageFile.name}</p>` : '';
                    
                    resultCard.innerHTML = `
                        <div class="p-4">
                            ${imageName}
                            <h3 class="text-lg font-semibold text-gray-800 mb-2 capitalize">Style ${styleIndex + 1}: ${style.replace('-', ' ')}</h3>
                            <div class="relative">
                                <img src="${data.generated_images[0].data}" alt="${style} style" class="result-image">
                                <div class="hover-overlay">
                                    <img src="${data.generated_images[0].data}" alt="${style} style" class="hover-image">
                                </div>
                            </div>
                            <button class="mt-3 px-4 py-2 bg-indigo-600 text-white rounded-md text-sm font-medium hover:bg-indigo-700 transition-colors w-full" onclick="downloadImage('${data.generated_images[0].data}', '${style}_img${imageIndex + 1}_${imageFile.name.replace(/\.[^/.]+$/, '')}')">
                                <i data-feather="download" class="w-4 h-4 mr-2 inline"></i> Download
                            </button>
                        </div>
                    `;
                    resultsGrid.appendChild(resultCard);
                    
                    // Add pan functionality to the hover image
                    const panImage = resultCard.querySelector('.hover-image');
                    const panContainer = resultCard.querySelector('.result-card');
                    
                    if (panImage && panContainer) {
                        let isHovering = false;
                        
                        panContainer.addEventListener('mouseenter', () => {
                            isHovering = true;
                        });
                        
                        panContainer.addEventListener('mouseleave', () => {
                            isHovering = false;
                            panImage.style.transform = 'scale(1) translate(0, 0)';
                        });
                        
                        panContainer.addEventListener('mousemove', (e) => {
                            if (!isHovering) return;
                            
                            const rect = panContainer.getBoundingClientRect();
                            const x = e.clientX - rect.left;
                            const y = e.clientY - rect.top;
                            
                            // Calculate pan offset to cover the entire image
                            const scale = 2.5; // Scale up more to show full image when panning
                            const panX = (x / rect.width - 0.5) * 0.8; // 80% pan range for full coverage
                            const panY = (y / rect.height - 0.5) * 0.8;
                            
                            // Apply transform with zoom and pan to see entire image
                            panImage.style.transform = `scale(${scale}) translate(${panX * 100}px, ${panY * 100}px)`;
                        });
                    }
                }
                
                completedTasks++;
                testAllText.textContent = `Testing All Styles... (${completedTasks}/${totalTasks})`;
                
                // Small delay to prevent overwhelming the API
                await new Promise(resolve => setTimeout(resolve, 1000));
                
            } catch (error) {
                console.error(`Error testing ${imageFile.name} with style ${style}:`, error);
                completedTasks++;
            }
        }
    }
    
    // Reset button state
    testAllBtn.disabled = false;
    testAllText.textContent = 'Test All Styles';
    testAllSpinner.classList.add('hidden');
    
    // Show completion message
    alert(`Test completed! Generated ${completedTasks} styled images. Check the results below.`);
}

// Download All Images Function
async function downloadAllImages() {
    const resultsGrid = document.getElementById('resultsGrid');
    const images = resultsGrid.querySelectorAll('img');
    
    if (images.length === 0) {
        alert('No images to download. Please generate some images first.');
        return;
    }
    
    // Create a zip file using JSZip
    const JSZip = window.JSZip || await loadJSZip();
    const zip = new JSZip();
    
    // Add each image to the zip
    images.forEach((img, index) => {
        const imgSrc = img.src;
        const base64Data = imgSrc.split(',')[1];
        const styleName = img.closest('.bg-white').querySelector('h3').textContent.toLowerCase().replace(/\s+/g, '-');
        const fileName = `${styleName}-${index + 1}.png`;
        
        zip.file(fileName, base64Data, { base64: true });
    });
    
    // Generate and download the zip
    try {
        const content = await zip.generateAsync({ type: 'blob' });
        const url = URL.createObjectURL(content);
        const a = document.createElement('a');
        a.href = url;
        a.download = `styled-images-${new Date().toISOString().slice(0, 10)}.zip`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        alert(`Downloaded ${images.length} images as a ZIP file!`);
    } catch (error) {
        console.error('Error creating ZIP file:', error);
        alert('Error creating ZIP file. Please try downloading images individually.');
    }
}

// Load JSZip library dynamically
async function loadJSZip() {
    return new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';
        script.onload = () => resolve(window.JSZip);
        script.onerror = () => reject(new Error('Failed to load JSZip library'));
        document.head.appendChild(script);
    });
}


// Simple text input field switching
function setupTextInputSwitching() {
    const radioButtons = document.querySelectorAll('input[name="textType"]');
    const scoresInput = document.getElementById('scoresInput');
    const highlightInput = document.getElementById('highlightInput');
    
    function updateTextInputs() {
        const selectedType = document.querySelector('input[name="textType"]:checked').value;
        
        if (selectedType === 'scores') {
            scoresInput.classList.remove('hidden');
            highlightInput.classList.add('hidden');
        } else {
            scoresInput.classList.add('hidden');
            highlightInput.classList.remove('hidden');
        }
    }
    
    // Add event listeners
    radioButtons.forEach(radio => {
        radio.addEventListener('change', updateTextInputs);
    });
    
    // Initial update
    updateTextInputs();
}

// Initialize Style Slots with Add Style Buttons
function initializeStyleSlots() {
    // Function to add event listeners to all Add Style buttons
    function addEventListenersToButtons() {
        const addStyleBtns = document.querySelectorAll('.add-style-btn');
        
        addStyleBtns.forEach((btn, index) => {
            // Remove any existing listeners to prevent duplicates
            btn.removeEventListener('click', handleAddStyleClick);
            // Add the event listener
            btn.addEventListener('click', handleAddStyleClick);
        });
    }
    
    // Handle Add Style button clicks
    function handleAddStyleClick() {
        const slotIndex = parseInt(this.dataset.slot) - 1;
        
        // Store the current slot index for when a style is selected
        window.currentSlotIndex = slotIndex;
        
        // Open the existing custom style modal
        openCustomStyleModal();
    }
    
    // Handle Edit Style button clicks (for existing slots)
    function handleEditStyleClick() {
        const slotIndex = parseInt(this.dataset.slot) - 1;
        
        // Store the current slot index for when a style is selected
        window.currentSlotIndex = slotIndex;
        
        // Load existing slot parameters into the modal
        loadSlotParametersIntoModal(slotIndex);
        
        // Open the existing custom style modal
        openCustomStyleModal();
    }
    
    // Initial setup
    addEventListenersToButtons();
    
    // Re-setup when slots are reset (after removing styles)
    const observer = new MutationObserver(function(mutations) {
        mutations.forEach(function(mutation) {
            if (mutation.type === 'childList') {
                // Check if any Add Style buttons were added
                const addedNodes = Array.from(mutation.addedNodes);
                const hasAddButtons = addedNodes.some(node => 
                    node.nodeType === 1 && (node.classList?.contains('add-style-btn') || node.querySelector?.('.add-style-btn'))
                );
                
                if (hasAddButtons) {
                    addEventListenersToButtons();
                }
            }
        });
    });
    
    // Observe the style slots container for changes
    const styleSlotsContainer = document.querySelector('.style-slot').parentElement;
    if (styleSlotsContainer) {
        observer.observe(styleSlotsContainer, { childList: true, subtree: true });
    }
}


// Add multiple styles to slot
function addStylesToSlot(slot, styleNames, slotIndex) {
    // Remove from other slots if already selected
    styleNames.forEach(styleName => removeStyleFromAllSlots(styleName));
    
    // Clear slot content
    slot.innerHTML = '';
    slot.classList.add('occupied');
    
    // Create container for multiple styles
    const stylesContainer = document.createElement('div');
    stylesContainer.className = 'flex flex-col items-center justify-center h-full p-2';
    
    if (styleNames.length === 1) {
        // Single style display
        stylesContainer.innerHTML = `
            <div class="text-center">
                <div class="w-12 h-12 bg-gradient-to-br from-purple-100 to-pink-200 rounded-lg flex items-center justify-center mb-2 mx-auto">
                    <i data-feather="palette" class="w-6 h-6 text-purple-600"></i>
                </div>
                <p class="text-sm font-medium text-gray-800 capitalize">${styleNames[0].replace('-', ' ')}</p>
                <div class="flex space-x-2 mt-2">
                    <button class="edit-style text-blue-500 hover:text-blue-700 transition-colors" data-slot="${slotIndex + 1}">
                        <i data-feather="edit-2" class="w-4 h-4"></i>
                    </button>
                    <button class="remove-style text-red-500 hover:text-red-700 transition-colors">
                        <i data-feather="x" class="w-4 h-4"></i>
                    </button>
                </div>
            </div>
        `;
    } else {
        // Multiple styles display
        const stylesList = styleNames.map(style => 
            `<span class="inline-block bg-purple-100 text-purple-800 text-xs px-2 py-1 rounded-full mr-1 mb-1">${style.replace('-', ' ')}</span>`
        ).join('');
        
        stylesContainer.innerHTML = `
            <div class="text-center">
                <div class="w-12 h-12 bg-gradient-to-br from-purple-100 to-pink-200 rounded-lg flex items-center justify-center mb-2 mx-auto">
                    <i data-feather="layers" class="w-6 h-6 text-purple-600"></i>
                </div>
                <p class="text-xs font-medium text-gray-600 mb-2">${styleNames.length} Styles</p>
                <div class="flex flex-wrap justify-center mb-2">
                    ${stylesList}
                </div>
                <div class="flex space-x-2 mt-2">
                    <button class="edit-style text-blue-500 hover:text-blue-700 transition-colors" data-slot="${slotIndex + 1}">
                        <i data-feather="edit-2" class="w-4 h-4"></i>
                    </button>
                    <button class="remove-style text-red-500 hover:text-red-700 transition-colors">
                        <i data-feather="x" class="w-4 h-4"></i>
                    </button>
                </div>
            </div>
        `;
    }
    
    slot.appendChild(stylesContainer);
    feather.replace();
    
    // Add click handlers
    const removeBtn = slot.querySelector('.remove-style');
    removeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        removeStyleFromSlot(slot, slotIndex);
    });
    
    const editBtn = slot.querySelector('.edit-style');
    editBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        handleEditStyleClick.call(editBtn);
    });
    
    // Update global state - store all styles in the slot
    styleSlots[slotIndex] = styleNames;
    
    // Initialize slot parameters if not exists
    if (!slotParameters[slotIndex]) {
        slotParameters[slotIndex] = {
            weights: styleNames.map((_, index) => 
                index < styleNames.length ? Math.floor(100 / styleNames.length) : 0
            ),
            styleSpecificParams: {},
            generalAdjustments: {
                colorVibrancy: 50,
                lightingIntensity: 50,
                contrastLevel: 50,
                overallMood: 'neutral'
            }
        };
    }
    
    updateSelectedStyles();
}

// Add single style to slot (for backward compatibility)
function addStyleToSlot(slot, styleName, slotIndex) {
    addStylesToSlot(slot, [styleName], slotIndex);
}

// Load slot parameters into modal for editing
function loadSlotParametersIntoModal(slotIndex) {
    const slotParams = slotParameters[slotIndex];
    if (!slotParams) return;
    
    // Load the styles into selectedCustomStyles for the modal
    selectedCustomStyles = [...styleSlots[slotIndex]];
    customStyleWeights = [...slotParams.weights];
    
    // Update the modal display
    updateSelectedStylesDisplay();
    updateStyleSpecificParams();
    
    // Load general adjustments
    const generalAdjustments = slotParams.generalAdjustments;
    if (generalAdjustments) {
        const colorVibrancy = document.getElementById('colorVibrancy');
        const lightingIntensity = document.getElementById('lightingIntensity');
        const contrastLevel = document.getElementById('contrastLevel');
        const overallMood = document.getElementById('overallMood');
        
        if (colorVibrancy) colorVibrancy.value = generalAdjustments.colorVibrancy;
        if (lightingIntensity) lightingIntensity.value = generalAdjustments.lightingIntensity;
        if (contrastLevel) contrastLevel.value = generalAdjustments.contrastLevel;
        if (overallMood) overallMood.value = generalAdjustments.overallMood;
    }
    
    // Load style-specific parameters
    const styleSpecificParams = slotParams.styleSpecificParams;
    if (styleSpecificParams) {
        Object.keys(styleSpecificParams).forEach(paramId => {
            const element = document.getElementById(paramId);
            if (element) {
                element.value = styleSpecificParams[paramId];
            }
        });
    }
}

// Save current modal parameters to a specific slot
function saveParametersToSlot(slotIndex) {
    // Initialize slot parameters if not exists
    if (!slotParameters[slotIndex]) {
        slotParameters[slotIndex] = {
            weights: [],
            styleSpecificParams: {},
            generalAdjustments: {}
        };
    }
    
    // Save weights
    slotParameters[slotIndex].weights = [...customStyleWeights];
    
    // Save general adjustments
    const colorVibrancy = document.getElementById('colorVibrancy');
    const lightingIntensity = document.getElementById('lightingIntensity');
    const contrastLevel = document.getElementById('contrastLevel');
    const overallMood = document.getElementById('overallMood');
    
    slotParameters[slotIndex].generalAdjustments = {
        colorVibrancy: colorVibrancy ? parseInt(colorVibrancy.value) : 50,
        lightingIntensity: lightingIntensity ? parseInt(lightingIntensity.value) : 50,
        contrastLevel: contrastLevel ? parseInt(contrastLevel.value) : 50,
        overallMood: overallMood ? overallMood.value : 'neutral'
    };
    
    // Save style-specific parameters
    slotParameters[slotIndex].styleSpecificParams = {};
    selectedCustomStyles.forEach(style => {
        const styleParams = getStyleSpecificParams(style);
        styleParams.forEach(param => {
            const element = document.getElementById(param.id);
            if (element) {
                slotParameters[slotIndex].styleSpecificParams[param.id] = element.value;
            }
        });
    });
}

// Remove style from slot
function removeStyleFromSlot(slot, slotIndex) {
    // Reset slot with Add Style button
    slot.innerHTML = `
        <div class="slot-content">
            <svg class="w-8 h-8 text-gray-400 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
            </svg>
            <p class="text-sm text-gray-500 mb-3">Add a style</p>
            <button class="add-style-btn px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors" data-slot="${slotIndex + 1}">
                Add Style
            </button>
        </div>
    `;
    slot.classList.remove('occupied');
    
    // Re-add event listener for the new button
    const addBtn = slot.querySelector('.add-style-btn');
    if (addBtn) {
        addBtn.addEventListener('click', function() {
            const slotIndex = parseInt(this.dataset.slot) - 1;
            openStyleSelectionModal(slotIndex);
        });
    }
    
    // Update global state
    styleSlots[slotIndex] = null;
    slotParameters[slotIndex] = null; // Clear slot parameters
    updateSelectedStyles();
}

// Remove style from all slots
function removeStyleFromAllSlots(styleName) {
    styleSlots.forEach((slotStyles, index) => {
        if (slotStyles) {
            if (Array.isArray(slotStyles)) {
                // Check if style exists in this slot's array
                if (slotStyles.includes(styleName)) {
                    const slot = document.querySelector(`[data-slot="${index + 1}"]`);
                    removeStyleFromSlot(slot, index);
                }
            } else if (slotStyles === styleName) {
                // Handle single style format (backward compatibility)
                const slot = document.querySelector(`[data-slot="${index + 1}"]`);
                removeStyleFromSlot(slot, index);
            }
        }
    });
}

// Update selected styles based on slots
function updateSelectedStyles() {
    // Flatten all styles from all slots
    const allSelectedStyles = [];
    styleSlots.forEach(slotStyles => {
        if (slotStyles) {
            if (Array.isArray(slotStyles)) {
                allSelectedStyles.push(...slotStyles);
            } else {
                allSelectedStyles.push(slotStyles);
            }
        }
    });
    
    if (allSelectedStyles.length === 0) {
        selectedStyle = null;
        selectedCustomStyles = [];
        document.getElementById('selectedStylesPreview').classList.add('hidden');
    } else if (allSelectedStyles.length === 1) {
        selectedStyle = allSelectedStyles[0];
        selectedCustomStyles = [];
        document.getElementById('selectedStylesPreview').classList.add('hidden');
    } else {
        selectedStyle = 'custom';
        selectedCustomStyles = allSelectedStyles;
        customStyleWeights = allSelectedStyles.map((_, index) => 
            index < allSelectedStyles.length ? Math.floor(100 / allSelectedStyles.length) : 0
        );
        
        // Show selected styles preview
        const preview = document.getElementById('selectedStylesPreview');
        const previewList = document.getElementById('selectedStylesPreviewList');
        
        previewList.innerHTML = '';
        allSelectedStyles.forEach((style, index) => {
            const styleTag = document.createElement('span');
            styleTag.className = 'inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800';
            styleTag.textContent = `${style.replace('-', ' ')} (${customStyleWeights[index]}%)`;
            previewList.appendChild(styleTag);
        });
        
        preview.classList.remove('hidden');
    }
}
