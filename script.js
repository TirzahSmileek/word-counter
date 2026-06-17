document.addEventListener('DOMContentLoaded', () => {
    const textInput = document.getElementById('text-input');
    const wordCountEl = document.getElementById('word-count');
    const charCountEl = document.getElementById('char-count');
    const sentenceCountEl = document.getElementById('sentence-count');
    const paragraphCountEl = document.getElementById('paragraph-count');
    const readingTimeEl = document.getElementById('reading-time');
    const copyBtn = document.getElementById('copy-btn');
    const clearBtn = document.getElementById('clear-btn');
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toast-message');

    // Keep track of previous values to apply micro-animations only on actual change
    let prevStats = {
        words: 0,
        chars: 0,
        sentences: 0,
        paragraphs: 0,
        readingTime: '0'
    };

    // Main Counter function
    function updateCounters() {
        const text = textInput.value;

        // Character Count
        const chars = text.length;

        // Word Count
        // Standard word match: split by whitespaces, filtering out empty entries
        const cleanText = text.trim();
        const words = cleanText === '' ? 0 : cleanText.split(/\s+/).length;

        // Sentence Count
        // Recognizes sentence ends (., !, ?) followed by spaces or end of text
        let sentences = 0;
        if (cleanText !== '') {
            const matches = text.match(/[.!?]+(\s+|$)/g);
            sentences = matches ? matches.length : 1;
        }

        // Paragraph Count
        // Split by one or more newlines, filtering out empty entries
        const paragraphs = cleanText === '' ? 0 : text.split(/\n+/).filter(p => p.trim() !== '').length;

        // Reading Time: Average reading speed of 200 WPM
        const wpm = 200;
        const readingTime = words === 0 ? '0' : (words / wpm).toFixed(1);

        // Update DOM values
        updateValueWithAnimation(wordCountEl, words, prevStats.words);
        updateValueWithAnimation(charCountEl, chars, prevStats.chars);
        updateValueWithAnimation(sentenceCountEl, sentences, prevStats.sentences);
        updateValueWithAnimation(paragraphCountEl, paragraphs, prevStats.paragraphs);
        
        if (readingTime !== prevStats.readingTime) {
            readingTimeEl.textContent = readingTime;
            prevStats.readingTime = readingTime;
        }

        // Save current stats for next comparison
        prevStats.words = words;
        prevStats.chars = chars;
        prevStats.sentences = sentences;
        prevStats.paragraphs = paragraphs;
    }

    // Helper for applying visual scaling micro-animation on update
    function updateValueWithAnimation(element, newValue, oldValue) {
        if (newValue !== oldValue) {
            element.textContent = newValue;
            element.classList.add('pop');
            // Remove the animation class once done
            setTimeout(() => {
                element.classList.remove('pop');
            }, 150);
        }
    }

    // Toast Notification System
    let toastTimeout;
    function showToast(message) {
        toastMessage.textContent = message;
        toast.classList.remove('hidden');

        // Clear any active timeout
        if (toastTimeout) {
            clearTimeout(toastTimeout);
        }

        toastTimeout = setTimeout(() => {
            toast.classList.add('hidden');
        }, 2500);
    }

    // Copy to Clipboard Action
    copyBtn.addEventListener('click', () => {
        const text = textInput.value;
        if (!text.trim()) {
            showToast('Nothing to copy!');
            return;
        }

        navigator.clipboard.writeText(text).then(() => {
            showToast('Text copied to clipboard!');
        }).catch(err => {
            console.error('Copy failed:', err);
            // Fallback copy method for older browsers
            try {
                textInput.select();
                document.execCommand('copy');
                window.getSelection().removeAllRanges();
                showToast('Text copied to clipboard!');
            } catch (fallbackErr) {
                showToast('Failed to copy text.');
            }
        });
    });

    // Clear Text Action
    clearBtn.addEventListener('click', () => {
        if (!textInput.value) return;
        textInput.value = '';
        updateCounters();
        textInput.focus();
        showToast('Text cleared!');
    });

    // Event listener for live updates as the user types
    textInput.addEventListener('input', updateCounters);
});
