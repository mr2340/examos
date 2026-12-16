import React, { useState, useCallback, useEffect } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { oneLight } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Copy, Check, Play, X } from 'lucide-react';
import { LivePreviewPanel } from './LivePreviewPanel';
import './CodePreview.css';

// Languages that support live preview
const RUNNABLE_LANGUAGES = new Set([
  'html', 'css', 'javascript', 'js', 'jsx', 'react', 'tsx', 'ts', 'typescript'
]);

const LANG_CANONICAL = {
  js: 'javascript', jsx: 'jsx', tsx: 'tsx', ts: 'typescript',
  react: 'jsx', html: 'html', css: 'css',
};

function getLangLabel(lang) {
  const map = {
    javascript: 'JavaScript', js: 'JavaScript', jsx: 'React JSX', tsx: 'React TSX',
    react: 'React JSX', typescript: 'TypeScript', ts: 'TypeScript',
    html: 'HTML', css: 'CSS', python: 'Python', bash: 'Bash', shell: 'Shell',
    sql: 'SQL', json: 'JSON', yaml: 'YAML', markdown: 'Markdown', md: 'Markdown',
    go: 'Go', rust: 'Rust', java: 'Java', cpp: 'C++', c: 'C', php: 'PHP', ruby: 'Ruby',
  };
  return map[lang?.toLowerCase()] || (lang ? lang.toUpperCase() : 'Code');
}

/**
 * Hook to detect if .light-mode is on body
 */
function useIsLightMode() {
  const [isLight, setIsLight] = useState(
    () => document.body.classList.contains('light-mode')
  );

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setIsLight(document.body.classList.contains('light-mode'));
    });
    observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  return isLight;
}

/**
 * CodeBlock — enhanced markdown code renderer with:
 *  - Light/dark aware syntax highlighting
 *  - Language badge + Copy + ▶ Run buttons
 *  - Portal LivePreviewPanel modal on Run
 */
export function CodeBlock({ node, inline, className, children, ...props }) {
  const [copied, setCopied] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const isLight = useIsLightMode();

  const match = /language-(\w+)/.exec(className || '');
  const lang = match ? match[1].toLowerCase() : null;
  
  // React-markdown v9+ no longer passes `inline`. We infer it if no language is matched
  // and there are no newlines in the content.
  const isInline = inline !== undefined ? inline : (!match && !String(children).includes('\n'));

  const code = String(children).replace(/\n$/, '');
  const isRunnable = lang && RUNNABLE_LANGUAGES.has(lang);
  const canonical = lang ? (LANG_CANONICAL[lang] || lang) : null;

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }, [code]);

  // Inline code
  if (isInline) {
    return (
      <code
        style={{
          background: isLight ? 'rgba(124,58,237,0.08)' : 'rgba(139,92,246,0.12)',
          color: isLight ? '#7c3aed' : '#a78bfa',
          padding: '0.15rem 0.4rem',
          borderRadius: '4px',
          fontFamily: "'Fira Code', monospace",
          fontSize: '0.88em',
          border: isLight ? '1px solid rgba(124,58,237,0.15)' : 'none',
        }}
        {...props}
      >
        {children}
      </code>
    );
  }

  // Pick syntax theme
  const syntaxTheme = isLight ? oneLight : vscDarkPlus;

  return (
    <>
      <div className="cb-wrapper">
        {/* ── Toolbar ── */}
        <div className="cb-toolbar">
          <div className="cb-toolbar-left">
            {lang && (
              <span className="cb-lang-badge">
                <span className="cb-lang-dot" />
                {getLangLabel(lang)}
              </span>
            )}
          </div>
          <div className="cb-toolbar-right">
            <button
              className={`cb-btn cb-copy-btn ${copied ? 'copied' : ''}`}
              onClick={handleCopy}
              title="Copy code"
            >
              {copied ? <><Check size={12} /> Copied!</> : <><Copy size={12} /> Copy</>}
            </button>

            {isRunnable && (
              <button
                className={`cb-btn cb-run-btn`}
                onClick={() => setShowPreview(true)}
                title="Run code in preview"
              >
                <Play size={12} /> Run
              </button>
            )}
          </div>
        </div>

        {/* ── Syntax Highlighted Code ── */}
        <SyntaxHighlighter
          style={syntaxTheme}
          language={canonical || 'text'}
          PreTag="div"
          customStyle={{
            margin: 0,
            borderRadius: '0 0 14px 14px',
            fontSize: '0.875rem',
            background: isLight ? '#f8f9fc' : '#0d0d1a',
            border: 'none',
            padding: '1.25rem 1.5rem',
          }}
          showLineNumbers={code.split('\n').length > 4}
          lineNumberStyle={{
            color: isLight ? 'rgba(0,0,0,0.2)' : 'rgba(255,255,255,0.18)',
            fontSize: '0.75rem',
            minWidth: '2rem',
          }}
          {...props}
        >
          {code}
        </SyntaxHighlighter>
      </div>

      {/* ── Live Preview Modal (portal) ── */}
      {showPreview && isRunnable && (
        <LivePreviewPanel
          code={code}
          language={canonical || lang}
          onClose={() => setShowPreview(false)}
        />
      )}
    </>
  );
}
