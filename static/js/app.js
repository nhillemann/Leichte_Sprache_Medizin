// Main application JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const inputText = document.getElementById('inputText');
    const translateBtn = document.getElementById('translateBtn');
    const loadingSpinner = document.getElementById('loadingSpinner');
    const emptyState = document.getElementById('emptyState');
    const translatedText = document.getElementById('translatedText');
    const translatedContent = document.getElementById('translatedContent');
    const copyBtn = document.getElementById('copyBtn');
    const charCount = document.getElementById('charCount');
    const alertContainer = document.getElementById('alertContainer');

    // Character counter
    inputText.addEventListener('input', function() {
        const count = inputText.value.length;
        charCount.textContent = count;
        
        // Update character counter color based on limit
        if (count > 4500) {
            charCount.style.color = '#dc3545';
        } else if (count > 4000) {
            charCount.style.color = '#fd7e14';
        } else {
            charCount.style.color = '#0066cc';
        }
        
        // Enable/disable translate button
        translateBtn.disabled = count === 0 || count > 5000;
    });

    // Translation function
    async function translateText() {
        const text = inputText.value.trim();
        
        if (!text) {
            showAlert('Bitte geben Sie einen Text ein.', 'danger');
            return;
        }

        if (text.length > 5000) {
            showAlert('Text ist zu lang. Maximal 5000 Zeichen erlaubt.', 'danger');
            return;
        }

        // Show loading state
        showLoadingState();

        try {
            const response = await fetch('/translate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ text: text })
            });

            const data = await response.json();

            if (data.success) {
                showTranslatedText(data.translated_text);
                showAlert('Übersetzung erfolgreich!', 'success');
            } else {
                hideLoadingState();
                showAlert(data.error || 'Ein Fehler ist aufgetreten.', 'danger');
            }
        } catch (error) {
            hideLoadingState();
            console.error('Translation error:', error);
            showAlert('Netzwerk-Fehler. Bitte versuchen Sie es erneut.', 'danger');
        }
    }

    // Show loading state
    function showLoadingState() {
        translateBtn.disabled = true;
        translateBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Übersetzt...';
        
        emptyState.classList.add('d-none');
        translatedText.classList.add('d-none');
        loadingSpinner.classList.remove('d-none');
    }

    // Hide loading state
    function hideLoadingState() {
        translateBtn.disabled = false;
        translateBtn.innerHTML = '<i class="fas fa-language me-2"></i>Übersetzen in Leichte Sprache';
        loadingSpinner.classList.add('d-none');
    }

    // Show translated text
    function showTranslatedText(text) {
        hideLoadingState();
        
        // Format the text to preserve line breaks and basic formatting
        const formattedText = text
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') // Bold text
            .replace(/\*(.*?)\*/g, '<em>$1</em>') // Italic text
            .replace(/\n/g, '<br>') // Line breaks
            .replace(/•/g, '&bull;'); // Bullet points
            
        translatedContent.innerHTML = formattedText;
        emptyState.classList.add('d-none');
        loadingSpinner.classList.add('d-none');
        translatedText.classList.remove('d-none');
        
        // Scroll to output area on mobile
        if (window.innerWidth < 768) {
            translatedText.scrollIntoView({ behavior: 'smooth' });
        }
    }

    // Copy to clipboard function
    async function copyToClipboard() {
        const text = translatedContent.innerText;
        
        try {
            await navigator.clipboard.writeText(text);
            showAlert('Text wurde kopiert!', 'success');
            
            // Temporarily change button text
            const originalText = copyBtn.innerHTML;
            copyBtn.innerHTML = '<i class="fas fa-check me-2"></i>Kopiert!';
            copyBtn.classList.remove('btn-outline-secondary');
            copyBtn.classList.add('btn-success');
            
            setTimeout(() => {
                copyBtn.innerHTML = originalText;
                copyBtn.classList.remove('btn-success');
                copyBtn.classList.add('btn-outline-secondary');
            }, 2000);
            
        } catch (error) {
            console.error('Copy failed:', error);
            showAlert('Kopieren fehlgeschlagen. Bitte manuell kopieren.', 'danger');
        }
    }

    // Show alert messages
    function showAlert(message, type) {
        const alertDiv = document.createElement('div');
        alertDiv.className = `alert alert-${type} alert-dismissible fade show`;
        alertDiv.innerHTML = `
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;
        
        alertContainer.appendChild(alertDiv);
        
        // Auto-dismiss after 5 seconds
        setTimeout(() => {
            if (alertDiv.parentNode) {
                alertDiv.remove();
            }
        }, 5000);
    }

    // Event listeners
    translateBtn.addEventListener('click', translateText);
    copyBtn.addEventListener('click', copyToClipboard);
    
    // Enter key in textarea (Ctrl+Enter to translate)
    inputText.addEventListener('keydown', function(e) {
        if (e.ctrlKey && e.key === 'Enter') {
            e.preventDefault();
            translateText();
        }
    });

    // Clear output when input is cleared
    inputText.addEventListener('input', function() {
        if (!inputText.value.trim()) {
            translatedText.classList.add('d-none');
            emptyState.classList.remove('d-none');
        }
    });

    // Initialize character count
    charCount.textContent = inputText.value.length;
});

// Global error handler for uncaught errors
window.addEventListener('error', function(e) {
    console.error('Global error:', e.error);
});
