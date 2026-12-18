(function () {
    const STORAGE_KEY = 'twd-theme';
    const THEME_COLORS = {
        dark: '#07090f',
        light: '#efe7d6'
    };
    const root = document.documentElement;
    let transitionTimer = null;

    function getCurrentTheme() {
        return root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    }

    function syncMetaThemeColor(theme) {
        const meta = document.querySelector('meta[name="theme-color"]');
        if (meta) {
            meta.setAttribute('content', THEME_COLORS[theme] || THEME_COLORS.dark);
        }
    }

    function syncToggleButton(button, theme) {
        if (!button) return;
        const isLight = theme === 'light';
        const label = isLight ? 'Switch to dark mode' : 'Switch to light mode';
        button.setAttribute('aria-label', label);
        button.setAttribute('title', label);
        button.setAttribute('aria-pressed', String(isLight));
    }

    function applyTheme(theme, animate, persist = true) {
        const nextTheme = theme === 'light' ? 'light' : 'dark';

        if (animate) {
            root.classList.add('theme-transitioning');
            clearTimeout(transitionTimer);
            transitionTimer = setTimeout(() => {
                root.classList.remove('theme-transitioning');
            }, 380);
        }

        root.setAttribute('data-theme', nextTheme);
        syncMetaThemeColor(nextTheme);

        if (persist) {
            try {
                localStorage.setItem(STORAGE_KEY, nextTheme);
            } catch (err) {
                // Ignore storage errors in restricted browsing contexts.
            }
        }

        const toggleBtn = document.getElementById('theme-toggle');
        syncToggleButton(toggleBtn, nextTheme);
        window.dispatchEvent(new CustomEvent('twd-theme-change', { detail: { theme: nextTheme } }));
    }

    document.addEventListener('DOMContentLoaded', () => {
        const initialTheme = getCurrentTheme();
        root.setAttribute('data-theme', initialTheme);
        syncMetaThemeColor(initialTheme);

        const toggleBtn = document.getElementById('theme-toggle');
        syncToggleButton(toggleBtn, initialTheme);

        if (toggleBtn) {
            toggleBtn.addEventListener('click', () => {
                const nextTheme = getCurrentTheme() === 'light' ? 'dark' : 'light';
                applyTheme(nextTheme, true, true);
            });
        }
    });

    window.addEventListener('storage', (e) => {
        if (e.key !== STORAGE_KEY) return;
        const nextTheme = e.newValue === 'light' ? 'light' : 'dark';
        if (nextTheme !== getCurrentTheme()) {
            applyTheme(nextTheme, false, false);
        }
    });
})();
