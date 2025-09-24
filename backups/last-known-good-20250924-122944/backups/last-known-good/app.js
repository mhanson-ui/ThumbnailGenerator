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
                    
                    // Use single image if available, otherwise use first batch image
                    const imageFile = singleFile || batchFiles[0];
                    
                    // Get metadata
                    const metadata = {
                        eventName: document.getElementById('eventName').value,
                        eventDate: document.getElementById('eventDate').value,
                        eventTime: document.getElementById('eventTime').value,
                        eventLocation: document.getElementById('eventLocation').value,
                        eventScore: document.getElementById('eventScore').value,
                        eventDescription: document.getElementById('eventDescription').value,
                        // Text treatment controls
                        textStyle: document.getElementById('textStyle').value,
                        textTreatment: document.getElementById('textTreatment').value,
                        textPosition: document.getElementById('textPosition').value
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
                    resultsContainer.innerHTML = '<div class="col-span-full text-center py-8"><div class="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div><p class="mt-4 text-gray-600">Generating image...</p></div>';
                    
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
                    
                    // Display results
                    resultsContainer.innerHTML = '';
                    
                    if (generatedImages.length === 0) {
                        resultsContainer.innerHTML = '<div class="col-span-full text-center py-8 text-red-600">No images were generated. Please try again.</div>';
                    } else {
                        generatedImages.forEach((img, index) => {
                            const resultCard = document.createElement('div');
                            resultCard.className = 'bg-white rounded-lg border border-gray-200 overflow-hidden';
                            
                            const imgElement = document.createElement('img');
                            imgElement.src = img.data;
                            imgElement.className = 'w-full h-48 object-cover';
                            imgElement.alt = img.name;
                            
                            const cardBody = document.createElement('div');
                            cardBody.className = 'p-4';
                            
                            const title = document.createElement('h3');
                            title.className = 'font-semibold text-gray-800 mb-2';
                            title.textContent = img.name;
                            
                            const downloadBtn = document.createElement('button');
                            downloadBtn.className = 'mt-3 px-4 py-2 bg-indigo-600 text-white rounded-md text-sm font-medium hover:bg-indigo-700 transition-colors w-full';
                            downloadBtn.innerHTML = '<i data-feather="download" class="w-4 h-4 mr-2 inline"></i> Download';
                            downloadBtn.onclick = () => {
                                const link = document.createElement('a');
                                link.href = img.data;
                                link.download = `${img.name.replace(' ', '_')}_${index + 1}.png`;
                                link.click();
                            };
                            
                            cardBody.appendChild(title);
                            cardBody.appendChild(downloadBtn);
                            
                            resultCard.appendChild(imgElement);
                            resultCard.appendChild(cardBody);
                            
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
            
            // Text preview updates
            setupTextPreview();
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
    }, 100);
}

function updateSelectedStylesDisplay() {
    const container = document.getElementById('selectedStylesContainer');
    const list = document.getElementById('selectedStylesList');
    
    if (!container || !list) {
        console.error('Required DOM elements not found!');
        return;
    }
    
    if (selectedCustomStyles.length === 0) {
        container.style.display = 'none';
        updateStyleSpecificParams();
        return;
    }
    
    container.style.display = 'block';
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
    const paramsContainer = document.getElementById('styleSpecificParams');
    const paramsContent = document.getElementById('styleParamsContainer');
    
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
        'painterly': [
            {
                id: 'painterly_stroke_width',
                label: 'Brush Stroke Width',
                type: 'range',
                min: 1,
                max: 10,
                default: 5,
                labels: ['Fine', 'Bold']
            },
            {
                id: 'painterly_paint_type',
                label: 'Paint Type',
                type: 'select',
                default: 'oil',
                options: [
                    { value: 'oil', label: 'Oil Paint' },
                    { value: 'watercolor', label: 'Watercolor' },
                    { value: 'acrylic', label: 'Acrylic' },
                    { value: 'digital', label: 'Digital Paint' }
                ]
            }
        ],
        'comic-book': [
            {
                id: 'comic_outline_thickness',
                label: 'Outline Thickness',
                type: 'range',
                min: 1,
                max: 8,
                default: 3,
                labels: ['Thin', 'Thick']
            },
            {
                id: 'comic_halftone_density',
                label: 'Halftone Density',
                type: 'range',
                min: 10,
                max: 90,
                default: 50,
                labels: ['Sparse', 'Dense']
            }
        ],
        'video-game': [
            {
                id: 'videogame_glow_intensity',
                label: 'Glow Intensity',
                type: 'range',
                min: 0,
                max: 100,
                default: 70,
                labels: ['Subtle', 'Intense']
            },
            {
                id: 'videogame_style_era',
                label: 'Game Era',
                type: 'select',
                default: 'modern',
                options: [
                    { value: 'retro', label: 'Retro (8-bit)' },
                    { value: 'modern', label: 'Modern (HD)' },
                    { value: 'nextgen', label: 'Next-Gen (4K)' }
                ]
            }
        ],
        'spotlight': [
            {
                id: 'spotlight_intensity',
                label: 'Spotlight Intensity',
                type: 'range',
                min: 20,
                max: 100,
                default: 80,
                labels: ['Soft', 'Harsh']
            },
            {
                id: 'spotlight_color',
                label: 'Spotlight Color',
                type: 'select',
                default: 'white',
                options: [
                    { value: 'white', label: 'White' },
                    { value: 'warm', label: 'Warm' },
                    { value: 'cool', label: 'Cool' },
                    { value: 'colored', label: 'Colored' }
                ]
            }
        ],
        'fish-eye': [
            {
                id: 'fisheye_distortion',
                label: 'Distortion Level',
                type: 'range',
                min: 10,
                max: 100,
                default: 60,
                labels: ['Subtle', 'Extreme']
            },
            {
                id: 'fisheye_angle',
                label: 'Viewing Angle',
                type: 'select',
                default: 'wide',
                options: [
                    { value: 'wide', label: 'Wide Angle' },
                    { value: 'ultra_wide', label: 'Ultra Wide' },
                    { value: 'panoramic', label: 'Panoramic' }
                ]
            }
        ],
        'gradient': [
            {
                id: 'gradient_direction',
                label: 'Gradient Direction',
                type: 'select',
                default: 'diagonal',
                options: [
                    { value: 'horizontal', label: 'Horizontal' },
                    { value: 'vertical', label: 'Vertical' },
                    { value: 'diagonal', label: 'Diagonal' },
                    { value: 'radial', label: 'Radial' }
                ]
            },
            {
                id: 'gradient_complexity',
                label: 'Gradient Complexity',
                type: 'range',
                min: 2,
                max: 6,
                default: 3,
                labels: ['Simple', 'Complex']
            }
        ],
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
    
    // Set as selected style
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

// Test All Styles Function
async function testAllStyles() {
    const singleFileInput = document.getElementById('singleFileInput');
    const testAllBtn = document.getElementById('testAllStylesBtn');
    const testAllText = document.getElementById('testAllText');
    const testAllSpinner = document.getElementById('testAllSpinner');
    const resultsSection = document.getElementById('resultsSection');
    const resultsGrid = document.getElementById('resultsGrid');
    
    // Check if image is uploaded
    if (!singleFileInput.files[0]) {
        alert('Please upload an image first');
        return;
    }
    
    // Show loading state
    testAllBtn.disabled = true;
    testAllText.textContent = 'Testing All Styles...';
    testAllSpinner.classList.remove('hidden');
    
    // Get all available styles
    const allStyles = [
        'magazine', 'comic', 'espn', 'video-game', 'gradient', 'hi-contrast', 
        'comic-book', 'spotlight', 'players-only', 'painterly', 'sportsnet', 
        'black-white', 'fish-eye', 'players-graphic', 'holographic', 'liquid-metal', 
        'carbon-fiber', 'crystalline', 'claymation', 'tapestry', 'thermal', 
        'light-trails', 'neon-noir', 'risograph', 'double-exposure', 'ukiyo-e', 
        'art-deco', 'stained-glass', 'blueprint', 'glitch', 'voxel', 'retrofuturism', 
        'ink-splatter', 'engraving', 'topographic'
    ];
    
    // Clear previous results
    resultsGrid.innerHTML = '';
    resultsSection.classList.remove('hidden');
    
    // Collect metadata
    const metadata = {
        eventName: document.getElementById('eventName').value,
        eventDate: document.getElementById('eventDate').value,
        eventTime: document.getElementById('eventTime').value,
        eventLocation: document.getElementById('eventLocation').value,
        eventScore: document.getElementById('eventScore').value,
        eventDescription: document.getElementById('eventDescription').value,
        textStyle: document.getElementById('textStyle').value,
        textTreatment: document.getElementById('textTreatment').value,
        textPosition: document.getElementById('textPosition').value
    };
    
    let completedStyles = 0;
    const totalStyles = allStyles.length;
    
    // Process each style
    for (const style of allStyles) {
        try {
            console.log(`Testing style: ${style} (${completedStyles + 1}/${totalStyles})`);
            
            const formData = new FormData();
            formData.append('image', singleFileInput.files[0]);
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
                // Create result card for this style
                const resultCard = document.createElement('div');
                resultCard.className = 'bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300';
                resultCard.innerHTML = `
                    <div class="p-4">
                        <h3 class="text-lg font-semibold text-gray-800 mb-2 capitalize">${style.replace('-', ' ')}</h3>
                        <div class="relative group">
                            <img src="${data.generated_images[0].data}" alt="${style} style" class="w-full h-48 object-cover rounded-lg">
                            <div class="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-300 flex items-center justify-center">
                                <div class="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                    <img src="${data.generated_images[0].data}" alt="${style} style" class="max-w-4xl max-h-4xl object-contain rounded-lg shadow-2xl">
                                </div>
                            </div>
                        </div>
                    </div>
                `;
                resultsGrid.appendChild(resultCard);
            }
            
            completedStyles++;
            testAllText.textContent = `Testing All Styles... (${completedStyles}/${totalStyles})`;
            
            // Small delay to prevent overwhelming the API
            await new Promise(resolve => setTimeout(resolve, 1000));
            
        } catch (error) {
            console.error(`Error testing style ${style}:`, error);
            completedStyles++;
        }
    }
    
    // Reset button state
    testAllBtn.disabled = false;
    testAllText.textContent = 'Test All Styles';
    testAllSpinner.classList.add('hidden');
    
    // Show completion message
    alert(`Test completed! Generated ${completedStyles} styled images. Check the results below.`);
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

// Setup text preview functionality
function setupTextPreview() {
    const textFields = [
        { input: 'eventName', preview: 'previewEventName' },
        { input: 'eventDate', preview: 'previewEventDate' },
        { input: 'eventTime', preview: 'previewEventTime' },
        { input: 'eventLocation', preview: 'previewEventLocation' },
        { input: 'eventScore', preview: 'previewEventScore' },
        { input: 'eventDescription', preview: 'previewEventDescription' }
    ];
    
    textFields.forEach(field => {
        const inputElement = document.getElementById(field.input);
        const previewElement = document.getElementById(field.preview);
        
        if (inputElement && previewElement) {
            // Update preview on input
            inputElement.addEventListener('input', function() {
                previewElement.textContent = this.value || this.placeholder || 'Not specified';
            });
            
            // Initial update
            previewElement.textContent = inputElement.value || inputElement.placeholder || 'Not specified';
        }
    });
}


