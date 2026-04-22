// Design tokens as a style tag component
const TokenStyles = () => (
  <style>{`
    :root {
      --color-bg: #F7F8FA;
      --color-surface: #FFFFFF;
      --color-surface-muted: #F1F3F7;
      --color-border: #E6E8EF;
      --color-border-strong: #D6D9E2;
      --color-text: #0F172A;
      --color-text-muted: #5B6472;
      --color-text-subtle: #8A93A4;
      --color-text-inverse: #FFFFFF;
      --color-accent-50: #EEF3FF;
      --color-accent-100: #DCE6FF;
      --color-accent-200: #B8CCFF;
      --color-accent-500: #3B6CF6;
      --color-accent-600: #2F56D4;
      --color-accent-700: #2544AB;
      --color-success: #16A34A;
      --color-warning: #D97706;
      --color-danger: #E0425A;
      --color-danger-bg: #FDECEF;
      --radius-xs: 6px;
      --radius-sm: 10px;
      --radius-md: 12px;
      --radius-lg: 16px;
      --radius-xl: 20px;
      --radius-pill: 999px;
      --shadow-xs: 0 1px 2px rgba(15, 23, 42, 0.04);
      --shadow-sm: 0 2px 6px rgba(15, 23, 42, 0.05), 0 1px 2px rgba(15, 23, 42, 0.04);
      --shadow-md: 0 6px 16px rgba(15, 23, 42, 0.06), 0 2px 4px rgba(15, 23, 42, 0.04);
      --shadow-lg: 0 16px 40px rgba(15, 23, 42, 0.10), 0 4px 10px rgba(15, 23, 42, 0.04);
      --shadow-focus: 0 0 0 4px rgba(59, 108, 246, 0.18);
      --font-sans: 'Inter', -apple-system, 'Segoe UI', Roboto, system-ui, sans-serif;
      --font-mono: 'JetBrains Mono', ui-monospace, monospace;
      --ease-out: cubic-bezier(0.2, 0.8, 0.2, 1);
    }
    .w-app {
      font-family: var(--font-sans);
      color: var(--color-text);
      background: var(--color-bg);
      font-size: 15px;
      line-height: 24px;
      -webkit-font-smoothing: antialiased;
      letter-spacing: -0.005em;
    }
    .w-app *, .w-app *::before, .w-app *::after { box-sizing: border-box; }
    .w-app button { font-family: inherit; cursor: pointer; border: none; background: none; padding: 0; color: inherit; }
    .w-app a { color: inherit; text-decoration: none; }
    .w-app input, .w-app textarea { font-family: inherit; }
    /* scrollbar cleanup */
    .w-app *::-webkit-scrollbar { width: 8px; height: 8px; }
    .w-app *::-webkit-scrollbar-thumb { background: var(--color-border); border-radius: 8px; }
  `}</style>
);

window.TokenStyles = TokenStyles;
