class AIImageGenerator {
    constructor() {
        // Gemini API Configuration for prompt enhancement
        this.geminiApiKey = 'AIzaSyD-_oWflUgdktr1_nxjoFBjWanvwwmC6wc';
        this.geminiEndpoint = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent';
        
        this.styles = [
            { id: 'realistic', name: 'Photorealistic', img: 'https://image.pollinations.ai/prompt/photorealistic%20portrait%20cinematic%20lighting?width=200&height=120&nologo=true' },
            { id: 'cyberpunk', name: 'Cyberpunk', img: 'https://image.pollinations.ai/prompt/cyberpunk%20city%20neon%20lights%20futuristic?width=200&height=120&nologo=true' },
            { id: 'anime', name: 'Anime', img: 'https://image.pollinations.ai/prompt/anime%20style%20character%20vibrant%20colors?width=200&height=120&nologo=true' },
            { id: 'oil', name: 'Oil Painting', img: 'https://image.pollinations.ai/prompt/oil%20painting%20landscape%20textured%20brushstrokes?width=200&height=120&nologo=true' },
            { id: '3d', name: '3D Render', img: 'https://image.pollinations.ai/prompt/3d%20render%20abstract%20shapes%20glass%20material?width=200&height=120&nologo=true' },
            { id: 'minimal', name: 'Minimalist', img: 'https://image.pollinations.ai/prompt/minimalist%20vector%20art%20clean%20lines?width=200&height=120&nologo=true' }
        ];

        this.currentStyle = null;
        this.useGeminiEnhancement = true; // Enable AI prompt enhancement
        this.init();
    }

    init() {
        this.initializeElements();
        this.setupEventListeners();
        this.renderStyleOptions();
        this.startTypingAnimation();
        this.loadGallery();
    }

    initializeElements() {
        this.promptInput = document.getElementById('promptInput');
        this.generateBtn = document.getElementById('generateBtn');
        this.previewContainer = document.getElementById('previewContainer');
        this.placeholderState = this.previewContainer.querySelector('.placeholder-state');
        this.loadingState = document.getElementById('loadingState');
        this.resultState = document.getElementById('resultState');
        this.generatedImage = document.getElementById('generatedImage');
        this.charCurrent = document.getElementById('charCurrent');
        this.advancedToggle = document.getElementById('advancedSettingsToggle');
        this.guidanceSlider = document.getElementById('guidanceScale');
        this.guidanceValue = document.getElementById('guidanceValue');
        this.randomPromptBtn = document.getElementById('randomPrompt');
        
        // Action Buttons
        this.downloadBtn = document.getElementById('downloadBtn');
        this.regenerateBtn = document.getElementById('regenerateBtn');
        this.shareBtn = document.getElementById('shareBtn');
    }

    setupEventListeners() {
        // Generate Button
        this.generateBtn.addEventListener('click', () => this.handleGeneration());

        // Character Counter
        this.promptInput.addEventListener('input', (e) => {
            const length = e.target.value.length;
            if (this.charCurrent) {
                this.charCurrent.textContent = length;
            }
        });

        // Advanced Settings Toggle
        this.advancedToggle.addEventListener('click', () => {
            this.advancedToggle.parentElement.classList.toggle('open');
        });

        // Guidance Scale
        this.guidanceSlider.addEventListener('input', (e) => {
            this.guidanceValue.textContent = e.target.value;
        });

        // Random Prompt
        this.randomPromptBtn.addEventListener('click', () => {
            const prompts = [
                "A futuristic city with flying cars at sunset, cyberpunk style",
                "A serene japanese garden with cherry blossoms, digital art",
                "An astronaut playing chess with an alien on Mars, photorealistic",
                "A cute robot watering plants in a greenhouse, 3d render",
                "Majestic dragon soaring through storm clouds, fantasy art",
                "Underwater coral city with bioluminescent creatures, vibrant colors"
            ];
            const random = prompts[Math.floor(Math.random() * prompts.length)];
            this.promptInput.value = random;
            if (this.charCurrent) {
                this.charCurrent.textContent = random.length;
            }
        });

        // Keyboard Shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === '?' && e.shiftKey) {
                alert('Keyboard Shortcuts:\n\nEnter + Ctrl: Generate Image\n?: Show Shortcuts');
            }
            if (e.key === 'Enter' && e.ctrlKey) {
                this.handleGeneration();
            }
        });

        // Ratio Buttons
        document.querySelectorAll('.ratio-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.ratio-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
            });
        });

        // Action Buttons
        if (this.downloadBtn) this.downloadBtn.addEventListener('click', () => this.downloadImage());
        if (this.regenerateBtn) this.regenerateBtn.addEventListener('click', () => this.handleGeneration());
        if (this.shareBtn) this.shareBtn.addEventListener('click', () => this.shareImage());
    }

    renderStyleOptions() {
        const container = document.getElementById('styleOptions');
        container.innerHTML = this.styles.map(style => `
            <div class="style-card" data-style="${style.id}">
                <div class="style-preview">
                    <img src="${style.img}" alt="${style.name}">
                </div>
                <div class="style-name">${style.name}</div>
            </div>
        `).join('');

        container.querySelectorAll('.style-card').forEach(card => {
            card.addEventListener('click', () => {
                const isSelected = card.classList.contains('active');
                container.querySelectorAll('.style-card').forEach(c => c.classList.remove('active'));
                
                if (!isSelected) {
                    card.classList.add('active');
                    this.currentStyle = card.dataset.style;
                } else {
                    this.currentStyle = null;
                }
            });
        });
    }

    startTypingAnimation() {
        const textElement = document.querySelector('.typing-text');
        const fullText = 'Future';
        let charIndex = 0;

        const type = () => {
            if (charIndex < fullText.length) {
                textElement.textContent = fullText.substring(0, charIndex + 1);
                charIndex++;
                setTimeout(type, 150); // 150ms per character for smooth typing
            }
        };

        // Start typing after a brief delay
        setTimeout(type, 500);
    }

    async enhancePromptWithGemini(userPrompt) {
        if (!this.useGeminiEnhancement) {
            return userPrompt;
        }

        try {
            const response = await fetch(`${this.geminiEndpoint}?key=${this.geminiApiKey}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    contents: [{
                        parts: [{
                            text: `You are an expert at writing image generation prompts. Enhance this prompt to be more detailed and descriptive for AI image generation. Keep it under 150 words and focus on visual details, lighting, composition, and style. Only return the enhanced prompt, nothing else.\n\nUser prompt: ${userPrompt}`
                        }]
                    }]
                })
            });

            if (!response.ok) {
                console.warn('Gemini API failed, using original prompt');
                return userPrompt;
            }

            const data = await response.json();
            const enhancedPrompt = data.candidates[0].content.parts[0].text.trim();
            console.log('✨ Gemini enhanced prompt:', enhancedPrompt);
            return enhancedPrompt;
        } catch (error) {
            console.warn('Gemini enhancement failed:', error);
            return userPrompt;
        }
    }

    async handleGeneration() {
        const prompt = this.promptInput.value.trim();
        if (!prompt) {
            this.promptInput.focus();
            this.promptInput.parentElement.style.borderColor = '#ff6b6b';
            setTimeout(() => this.promptInput.parentElement.style.borderColor = '', 2000);
            return;
        }

        // Reset UI
        this.placeholderState.classList.add('hidden');
        this.resultState.classList.add('hidden');
        this.loadingState.classList.remove('hidden');
        this.generateBtn.disabled = true;
        this.generateBtn.innerHTML = '<i class="ri-loader-4-line ri-spin"></i> Enhancing with AI...';

        try {
            // Step 1: Enhance prompt with Gemini AI
            let finalPrompt = await this.enhancePromptWithGemini(prompt);
            
            // Step 2: Add style if selected
            if (this.currentStyle) {
                const styleName = this.styles.find(s => s.id === this.currentStyle).name;
                finalPrompt += `, ${styleName} style, high quality, detailed`;
            }

            // Update loading text
            this.generateBtn.innerHTML = '<i class="ri-loader-4-line ri-spin"></i> Generating...';

            // Step 3: Simulate steps for UX
            await this.simulateSteps();
            
            // Step 4: Generate image with enhanced prompt
            const seed = Math.floor(Math.random() * 1000000);
            const imageUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(finalPrompt)}?seed=${seed}&width=1024&height=1024&nologo=true`;
            
            await this.loadImage(imageUrl);
            
            this.showResult(imageUrl);
            this.addToGallery(imageUrl, prompt);

        } catch (error) {
            console.error('Generation failed:', error);
            alert('Something went wrong. Please try again.');
        } finally {
            this.loadingState.classList.add('hidden');
            this.generateBtn.disabled = false;
            this.generateBtn.innerHTML = '<i class="ri-sparkling-2-fill"></i> Generate Art';
        }
    }

    async simulateSteps() {
        const steps = document.querySelectorAll('.step');
        const delays = [600, 900, 900, 600];

        for (let i = 0; i < steps.length; i++) {
            steps.forEach(s => s.classList.remove('active'));
            steps[i].classList.add('active');
            await new Promise(r => setTimeout(r, delays[i]));
        }
    }

    loadImage(url) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = resolve;
            img.onerror = reject;
            img.src = url;
        });
    }

    showResult(url) {
        this.generatedImage.src = url;
        this.resultState.classList.remove('hidden');
    }

    async downloadImage() {
        const url = this.generatedImage.src;
        if (!url) return;

        try {
            const response = await fetch(url);
            const blob = await response.blob();
            const blobUrl = window.URL.createObjectURL(blob);
            
            const a = document.createElement('a');
            a.href = blobUrl;
            a.download = `ai-vision-${Date.now()}.jpg`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(blobUrl);
        } catch (error) {
            console.error('Download failed:', error);
            window.open(url, '_blank');
        }
    }

    async shareImage() {
        const url = this.generatedImage.src;
        if (!url) return;

        if (navigator.share) {
            try {
                await navigator.share({
                    title: 'AI Vision Art',
                    text: 'Check out this image I generated with AI Vision!',
                    url: url
                });
            } catch (error) {
                console.log('Share cancelled');
            }
        } else {
            try {
                await navigator.clipboard.writeText(url);
                alert('Image URL copied to clipboard!');
            } catch (err) {
                console.error('Failed to copy:', err);
            }
        }
    }

    addToGallery(url, prompt) {
        const grid = document.getElementById('galleryGrid');
        const item = document.createElement('div');
        item.className = 'gallery-item';
        item.innerHTML = `<img src="${url}" alt="${prompt}" loading="lazy">`;
        
        // Add click to view functionality
        item.addEventListener('click', () => {
            this.generatedImage.src = url;
            this.resultState.classList.remove('hidden');
            this.placeholderState.classList.add('hidden');
            this.previewContainer.scrollIntoView({ behavior: 'smooth' });
        });

        grid.prepend(item);
    }

    loadGallery() {
        // Initial mock gallery with reliable Pollinations AI images
        const mockImages = [
            { url: 'https://image.pollinations.ai/prompt/abstract%203d%20colorful%20shapes?seed=1&width=500&height=500&nologo=true', prompt: 'Abstract 3D' },
            { url: 'https://image.pollinations.ai/prompt/digital%20art%20fantasy%20landscape?seed=2&width=500&height=500&nologo=true', prompt: 'Digital Art' },
            { url: 'https://image.pollinations.ai/prompt/cyberpunk%20street%20neon?seed=3&width=500&height=500&nologo=true', prompt: 'Cyberpunk' },
            { url: 'https://image.pollinations.ai/prompt/neon%20city%20night%20rain?seed=4&width=500&height=500&nologo=true', prompt: 'Neon City' },
            { url: 'https://image.pollinations.ai/prompt/fantasy%20dragon%20mountains?seed=5&width=500&height=500&nologo=true', prompt: 'Fantasy Dragon' },
            { url: 'https://image.pollinations.ai/prompt/space%20nebula%20stars?seed=6&width=500&height=500&nologo=true', prompt: 'Space Nebula' }
        ];

        mockImages.forEach(item => this.addToGallery(item.url, item.prompt));
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    new AIImageGenerator();
});