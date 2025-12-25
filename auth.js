// Authentication JavaScript for AI Vision v2

class AuthManager {
    constructor() {
        this.init();
    }

    init() {
        this.setupPasswordToggle();
        this.setupMagicLink();
        
        // Page specific initializations
        if (document.querySelector('.registration-steps')) {
            this.registrationFlow = new RegistrationFlow();
        } else {
            // Signin page logic
            this.setupSigninForm();
        }
    }


    setupPasswordToggle() {
        const toggleButtons = document.querySelectorAll('.toggle-password');
        toggleButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const input = btn.previousElementSibling; // Assuming input is right before button or find closest
                const targetInput = input && input.tagName === 'INPUT' ? input : btn.parentElement.querySelector('input');
                
                if (targetInput) {
                    const isPassword = targetInput.type === 'password';
                    targetInput.type = isPassword ? 'text' : 'password';
                    btn.classList.toggle('show');
                }
            });
        });
    }

    setupMagicLink() {
        const magicBtn = document.getElementById('magicBtn');
        if (!magicBtn) return;

        magicBtn.addEventListener('click', async () => {
            const emailInput = document.getElementById('email');
            if (emailInput && !emailInput.value) {
                alert('Please enter your email address first.');
                emailInput.focus();
                return;
            }
            
            magicBtn.innerHTML = '✨ Sending...';
            magicBtn.disabled = true;
            
            await new Promise(r => setTimeout(r, 1500));
            
            document.querySelector('.magic-status').style.display = 'block';
            magicBtn.innerHTML = '✨ Link Sent';
        });
    }

    setupSigninForm() {
        const form = document.querySelector('form');
        if(!form) return;
        
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const btn = form.querySelector('.submit-btn');
            const originalText = btn.innerHTML;
            
            btn.classList.add('btn-loading');
            btn.innerHTML = ''; // Hide text for spinner
            
            setTimeout(() => {
                window.location.href = 'Index.html';
            }, 2000);
        });
    }
}

// Multi-step Registration Flow
class RegistrationFlow {
    constructor() {
        this.currentStep = 1;
        this.totalSteps = 3;
        this.init();
    }
    
    init() {
        this.setupNavigation();
        this.setupValidation();
        this.setupReferral();
    }
    
    updateProgress() {
        const progressBar = document.querySelector('.progress-bar');
        const percentage = (this.currentStep / this.totalSteps) * 100;
        progressBar.style.width = `${percentage}%`;
        
        // Update step indicators
        document.querySelectorAll('.step').forEach(step => {
            const stepNum = parseInt(step.dataset.step);
            step.classList.toggle('active', stepNum === this.currentStep);
            step.classList.toggle('completed', stepNum < this.currentStep);
        });
        
        // Show current step content
        const currentContent = document.querySelector('.step-content.active');
        const nextContent = document.querySelector(`.step-content[data-step="${this.currentStep}"]`);
        
        if (currentContent && nextContent && currentContent !== nextContent) {
            currentContent.classList.remove('active');
            nextContent.classList.add('active');
        }
    }
    
    setupNavigation() {
        // Next buttons
        document.querySelectorAll('.next-step').forEach(btn => {
            btn.addEventListener('click', () => {
                if (this.validateCurrentStep()) {
                    this.currentStep = Math.min(this.currentStep + 1, this.totalSteps);
                    this.updateProgress();
                }
            });
        });
        
        // Previous buttons
        document.querySelectorAll('.prev-step').forEach(btn => {
            btn.addEventListener('click', () => {
                this.currentStep = Math.max(this.currentStep - 1, 1);
                this.updateProgress();
            });
        });

        // Final Submit
        const finalBtn = document.querySelector('.final-submit');
        if(finalBtn) {
            finalBtn.addEventListener('click', () => {
                 if (this.validateCurrentStep()) {
                    finalBtn.classList.add('btn-loading');
                    finalBtn.querySelector('span').style.opacity = '0'; // Hide text
                    setTimeout(() => {
                         window.location.href = 'Index.html';
                    }, 2000);
                 }
            });
        }
    }
    
    validateCurrentStep() {
        const currentContent = document.querySelector(`.step-content[data-step="${this.currentStep}"]`);
        const inputs = currentContent.querySelectorAll('input[required]');
        let valid = true;
        
        inputs.forEach(input => {
            if (!input.checkValidity()) {
                valid = false;
                input.reportValidity();
                input.classList.add('input-error');
                setTimeout(() => input.classList.remove('input-error'), 500);
            }
        });
        
        // Specific checks for checkboxes in step 3
        if (this.currentStep === 3) {
            const tos = document.getElementById('tos');
            if (tos && !tos.checked) {
                alert('You must agree to the terms.');
                return false;
            }
        }
        
        return valid;
    }

    setupValidation() {
        // Username Check
        const checkBtn = document.querySelector('.check-availability');
        const usernameInput = document.getElementById('username');
        const statusDiv = document.querySelector('.availability-status');
        
        if (checkBtn && usernameInput) {
            checkBtn.addEventListener('click', async () => {
                const username = usernameInput.value;
                if(username.length < 3) return;
                
                checkBtn.innerHTML = '...';
                await new Promise(r => setTimeout(r, 800)); // Simulate API
                
                const available = Math.random() > 0.3; // Random result
                if (available) {
                    statusDiv.innerHTML = '<span class="available">✓ Username is available</span>';
                    usernameInput.style.borderColor = 'var(--accent)';
                } else {
                    statusDiv.innerHTML = '<span class="unavailable">✗ Username is taken</span>';
                    usernameInput.style.borderColor = '#EF4444';
                }
                checkBtn.innerHTML = 'Check';
            });
        }

        // Password Strength
        const passInput = document.getElementById('password');
        const barFill = document.querySelector('.strength-fill');
        const textSpan = document.querySelector('.strength-text');
        
        if (passInput) {
            passInput.addEventListener('input', (e) => {
                const val = e.target.value;
                let score = 0;
                if(val.length > 5) score++;
                if(val.length > 8) score++;
                if(/[A-Z]/.test(val)) score++;
                if(/[0-9]/.test(val)) score++;
                
                const percentage = Math.min(score * 25, 100);
                barFill.style.width = percentage + '%';
                
                if(score < 2) {
                    barFill.style.backgroundColor = '#EF4444';
                    textSpan.innerText = 'Weak';
                } else if (score < 3) {
                     barFill.style.backgroundColor = '#F59E0B';
                    textSpan.innerText = 'Fair';
                } else {
                     barFill.style.backgroundColor = '#10B981';
                    textSpan.innerText = 'Strong';
                }
            });
        }
        
        // Email Verify
        const verifyBtn = document.querySelector('.verify-email');
        const emailStatus = document.querySelector('.verification-status');
        if(verifyBtn) {
            verifyBtn.addEventListener('click', () => {
                verifyBtn.innerHTML = 'Sent!';
                setTimeout(() => {
                    emailStatus.innerHTML = '<span class="available">✓ Email verified</span>';
                    verifyBtn.style.display = 'none';
                }, 1500);
            });
        }
    }
    
    setupReferral() {
        const toggle = document.querySelector('.referral-toggle');
        const section = document.querySelector('.referral-input');
        if (toggle && section) {
            toggle.addEventListener('click', () => {
                section.classList.toggle('hidden');
                const icon = toggle.querySelector('.toggle-icon');
                icon.textContent = section.classList.contains('hidden') ? '+' : '-';
            });
        }
    }
}

// Initialize on load
document.addEventListener('DOMContentLoaded', () => {
    new AuthManager();
});
