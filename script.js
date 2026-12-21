(() => {
    const THEME_KEY = 'trees-card-theme';

    const root = document.documentElement;
    const themeToggle = document.getElementById('theme-toggle');
    const flipper = document.getElementById('card-flipper');
    const cardFront = document.getElementById('card-front');
    const cardBack = document.getElementById('card-back');
    const flipToBackBtn = document.getElementById('flip-to-back');
    const flipToFrontBtn = document.getElementById('flip-to-front');
    const copyButtons = document.querySelectorAll('.copy-btn');
    const copySummaryBtn = document.getElementById('copy-summary');
    const socialLinks = document.querySelectorAll('.social-btn');
    const toast = document.getElementById('toast');

    let toastTimer;

    function showToast(message) {
        toast.textContent = message;
        toast.classList.add('is-visible');
        window.clearTimeout(toastTimer);
        toastTimer = window.setTimeout(() => {
            toast.classList.remove('is-visible');
        }, 2600);
    }

    async function copyText(text) {
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(text);
            return;
        }
        const helper = document.createElement('textarea');
        helper.value = text;
        helper.setAttribute('readonly', '');
        helper.style.position = 'fixed';
        helper.style.opacity = '0';
        document.body.appendChild(helper);
        helper.select();
        document.execCommand('copy');
        document.body.removeChild(helper);
    }

    function applyTheme(theme) {
        root.setAttribute('data-theme', theme);
        const isDark = theme === 'dark';
        themeToggle.setAttribute('aria-pressed', String(isDark));
        themeToggle.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
    }

    function setFlipped(flipped) {
        flipper.classList.toggle('is-flipped', flipped);
        cardFront.setAttribute('aria-hidden', String(flipped));
        cardBack.setAttribute('aria-hidden', String(!flipped));

        if (flipped) {
            cardFront.setAttribute('inert', '');
            cardBack.removeAttribute('inert');
            flipToFrontBtn.focus({ preventScroll: true });
        } else {
            cardBack.setAttribute('inert', '');
            cardFront.removeAttribute('inert');
            flipToBackBtn.focus({ preventScroll: true });
        }
    }

    // Initialize theme button state
    applyTheme(root.getAttribute('data-theme') || 'light');

    themeToggle.addEventListener('click', () => {
        const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        try {
            localStorage.setItem(THEME_KEY, next);
        } catch {
            // Storage may be blocked in private or file:// contexts
        }
        showToast(next === 'dark' ? 'Dark theme enabled' : 'Light theme enabled');
    });

    flipToBackBtn.addEventListener('click', () => setFlipped(true));
    flipToFrontBtn.addEventListener('click', () => setFlipped(false));

    // Allow Escape key to flip back to front
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && flipper.classList.contains('is-flipped')) {
            setFlipped(false);
        }
    });

    // Click-to-copy buttons for email and phone
    copyButtons.forEach((button) => {
        button.addEventListener('click', async () => {
            const value = button.dataset.copy;
            const label = button.dataset.label || 'Value';
            try {
                await copyText(value);
                button.classList.add('is-copied');
                showToast(`${label} copied`);
                window.setTimeout(() => button.classList.remove('is-copied'), 1600);
            } catch {
                showToast('Could not copy automatically');
            }
        });
    });

    // Copy full ID card summary on the back face
    copySummaryBtn.addEventListener('click', async () => {
        const summary = [
            'Manish — Student (MRDU)',
            'Pass ID: EARTH-TR-001',
            "Email: trees@gmail.com (doesn't exist)",
            'Phone: +91 dont like to use phone',
            'Location: Earth'
        ].join('\n');

        try {
            await copyText(summary);
            showToast('Card details copied');
        } catch {
            showToast('Could not copy automatically');
        }
    });

    // Friendly feedback until placeholder social links are replaced
    socialLinks.forEach((link) => {
        link.addEventListener('click', (event) => {
            const href = link.getAttribute('href');
            if (!href || href === '#') {
                event.preventDefault();
                const name = link.dataset.social || 'Profile';
                showToast(`Add your ${name} URL in index.html`);
            }
        });
    });
})();