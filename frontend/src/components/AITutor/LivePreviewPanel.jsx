import React, { useState, useRef, useCallback, useEffect } from 'react';
import { createPortal } from 'react-dom';
import Editor from '@monaco-editor/react';
import {
  RefreshCw, Maximize2, Minimize2, Monitor, Smartphone,
  X, Play, Copy, Check, Sun, Moon
} from 'lucide-react';

// ─── Build iframe srcdoc ───────────────────────────────────────────────────
function buildSrcdoc(code, language, isDark) {
  const bg = isDark ? '#0c0c18' : '#ffffff';
  const text = isDark ? '#e2e8f0' : '#1e293b';
  const scrollColor = isDark ? 'rgba(139,92,246,0.3)' : 'rgba(124,58,237,0.25)';
  const consoleBg = isDark ? '#0a0814' : '#f8f9fc';
  const consoleBorder = isDark ? 'rgba(255,255,255,0.06)' : '#e2e8f0';

  const baseStyles = `
    <style>
      *, *::before, *::after { box-sizing: border-box; }
      body {
        margin: 0; padding: 20px;
        font-family: system-ui, -apple-system, sans-serif;
        background: ${bg}; color: ${text}; min-height: 100vh;
        transition: background 0.3s, color 0.3s;
      }
      ::-webkit-scrollbar { width: 6px; }
      ::-webkit-scrollbar-thumb { background: ${scrollColor}; border-radius: 4px; }
    </style>
  `;

  if (language === 'html') {
    if (/<html[\s>]/i.test(code)) return code;
    return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">${baseStyles}</head><body>${code}</body></html>`;
  }

  if (language === 'css') {
    return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8">${baseStyles}<style>${code}</style></head><body>
      <h1>Heading 1</h1><h2>Heading 2</h2>
      <p>Paragraph text. <strong>Bold</strong>, <em>italic</em>, <a href="#">link</a>.</p>
      <button class="my-button" style="background:#7c3aed;color:white;border:none;padding:8px 16px;border-radius:6px;cursor:pointer;">Button</button>
      <ul><li>Item 1</li><li>Item 2</li><li>Item 3</li></ul>
      <div class="box" style="width:100px;height:100px;background:#10b981;margin-top:1rem;border-radius:8px;"></div>
    </body></html>`;
  }

  if (language === 'javascript' || language === 'js' || language === 'typescript' || language === 'ts') {
    const errColor = isDark ? '#f87171' : '#dc2626';
    const warnColor = isDark ? '#fbbf24' : '#d97706';
    const infoColor = isDark ? '#60a5fa' : '#2563eb';
    const okColor = isDark ? '#e2e8f0' : '#1e293b';
    const promptColor = isDark ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.3)';
    return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8">${baseStyles}<style>
      body { padding: 12px; }
      #output { font-family: 'Fira Code', 'Cascadia Code', monospace; font-size: 0.82rem; }
      .l { padding: 5px 10px; border-radius: 5px; margin: 3px 0; display: flex; align-items: flex-start; gap: 8px; background: ${consoleBg}; border: 1px solid ${consoleBorder}; }
      .l::before { content: '>'; color: ${promptColor}; font-weight: bold; flex-shrink: 0; }
      .err { border-color: rgba(239,68,68,0.3); color: ${errColor}; }
      .warn { border-color: rgba(245,158,11,0.3); color: ${warnColor}; }
      .info { border-color: rgba(59,130,246,0.3); color: ${infoColor}; }
      .ok { color: ${okColor}; }
      .line-text { flex: 1; white-space: pre-wrap; word-break: break-all; }
    </style></head><body><div id="output"></div><script>
      const out=document.getElementById('output');
      const line=(t,c='ok')=>{const d=document.createElement('div');d.className='l '+c;const s=document.createElement('span');s.className='line-text';s.textContent=t;d.appendChild(s);out.appendChild(d);};
      const fmt=(...a)=>a.map(x=>typeof x==='object'?JSON.stringify(x,null,2):String(x)).join(' ');
      const _log=console.log,_w=console.warn,_e=console.error,_i=console.info;
      console.log=(...a)=>{line(fmt(...a),'ok');_log(...a);};
      console.warn=(...a)=>{line('⚠ '+fmt(...a),'warn');_w(...a);};
      console.error=(...a)=>{line('✖ '+fmt(...a),'err');_e(...a);};
      console.info=(...a)=>{line('ℹ '+fmt(...a),'info');_i(...a);};
      window.onerror=(msg,s,l)=>{line('✖ '+msg+' (line '+l+')','err');};
      try{${code}}catch(e){line('✖ '+e.message,'err');}
    <\/script></body></html>`;
  }

  if (language === 'jsx' || language === 'tsx' || language === 'react') {
    const hasRender = /ReactDOM\.render|createRoot|root\.render/.test(code);
    const componentCode = hasRender ? code : `
${code}
try {
  const rootEl = document.getElementById('root');
  const root = ReactDOM.createRoot(rootEl);
  root.render(React.createElement(App));
} catch(e) {
  document.getElementById('root').innerHTML =
    '<pre style="color:' + (${isDark ? "'#f87171'" : "'#dc2626'"}) + ';font-family:monospace;padding:12px;background:rgba(239,68,68,0.1);border-radius:8px;font-size:0.8rem">✖ ' + e.message + '</pre>';
}`;
    return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8">${baseStyles}</head><body>
      <div id="root"></div>
      <script src="https://unpkg.com/react@18/umd/react.development.js" crossorigin><\/script>
      <script src="https://unpkg.com/react-dom@18/umd/react-dom.development.js" crossorigin><\/script>
      <script src="https://unpkg.com/@babel/standalone/babel.min.js"><\/script>
      <script type="text/babel" data-type="module">${componentCode}<\/script>
      <script>window.onerror=function(msg,s,l){document.getElementById('root').innerHTML='<pre style="color:${isDark ? '#f87171' : '#dc2626'};font-family:monospace;padding:1rem;border-radius:8px;font-size:0.8rem;background:rgba(239,68,68,0.1)">✖ '+msg+'\\n(line '+l+')</pre>';}<\/script>
    </body></html>`;
  }

  return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8">${baseStyles}</head><body>
    <div style="color:${isDark ? '#94a3b8' : '#64748b'};font-family:monospace;font-size:0.875rem;padding:1rem;background:${isDark ? 'rgba(255,255,255,0.04)' : '#f1f5f9'};border-radius:8px;border:1px solid ${isDark ? 'rgba(255,255,255,0.08)' : '#e2e8f0'};">
      Preview not available for this language.<br/>Copy the code and run it locally.
    </div>
  </body></html>`;
}

const LANG_LABEL = {
  javascript: 'JavaScript', js: 'JavaScript', jsx: 'React JSX', tsx: 'React TSX',
  react: 'React JSX', typescript: 'TypeScript', ts: 'TypeScript', html: 'HTML', css: 'CSS',
};

// Map languages to Monaco language identifiers
function getMonacoLang(lang) {
  if (lang === 'jsx' || lang === 'react' || lang === 'js') return 'javascript';
  if (lang === 'tsx' || lang === 'ts') return 'typescript';
  return lang;
}

// ─── LivePreviewModal ─────────────────────────────────────────────────────
export function LivePreviewPanel({ code: initialCode, language, onClose }) {
  const [editableCode, setEditableCode] = useState(initialCode);
  const [modalTheme, setModalTheme] = useState('dark'); // 'dark' or 'light'
  const isDark = modalTheme === 'dark';
  const [srcdoc, setSrcdoc] = useState(() => buildSrcdoc(initialCode, language, isDark));
  const [viewMode, setViewMode] = useState('desktop');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [activePane, setActivePane] = useState('split');
  const iframeRef = useRef(null);

  const runCode = useCallback(() => {
    setIsRefreshing(true);
    setSrcdoc(buildSrcdoc(editableCode, language, isDark));
    setTimeout(() => setIsRefreshing(false), 500);
  }, [editableCode, language, isDark]);

  // Re-run whenever theme changes to update iframe colors
  useEffect(() => {
    setSrcdoc(buildSrcdoc(editableCode, language, isDark));
  }, [isDark, editableCode, language]);

  const toggleModalTheme = useCallback(() => {
    setModalTheme(prev => prev === 'dark' ? 'light' : 'dark');
  }, []);

  const copyCode = useCallback(() => {
    navigator.clipboard.writeText(editableCode).then(() => {
      setCopied(true); setTimeout(() => setCopied(false), 2000);
    });
  }, [editableCode]);

  const handleKeyDown = useCallback((e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); runCode(); }
    if (e.key === 'Escape') onClose();
  }, [runCode, onClose]);

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', handleKeyDown); document.body.style.overflow = ''; };
  }, [handleKeyDown]);

  const isJsx = language === 'jsx' || language === 'tsx' || language === 'react';
  const langLabel = LANG_LABEL[language] || language?.toUpperCase() || 'Code';

  const modal = (
    <div
      className={`lpp-modal-overlay${!isDark ? ' light-mode' : ''}`}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className={`lpp-modal${isFullscreen ? ' fullscreen' : ''}${!isDark ? ' light-mode' : ''}`}>

        {/* ── Modal Header ── */}
        <div className="lpp-modal-header">
          <div className="lpp-modal-header-left">
            {/* macOS Traffic Lights */}
            <div className="lpp-traffic-lights">
              <button className="lpp-tl lpp-tl-red" onClick={onClose} title="Close" />
              <span className="lpp-tl lpp-tl-yellow" />
              <button
                className="lpp-tl lpp-tl-green"
                onClick={() => setIsFullscreen(f => !f)}
                title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
              />
            </div>

            {/* Title */}
            <div className="lpp-modal-title-group">
              <span className="lpp-modal-title">
                <Play size={13} style={{ color: '#34d399' }} />
                Live Preview
              </span>
              <span className="lpp-modal-lang-badge">{langLabel}</span>
              {isJsx && <span className="lpp-modal-react-badge">⚛ Babel</span>}
            </div>
          </div>

          {/* Pane selector */}
          <div className="lpp-modal-header-center">
            <div className="lpp-pane-tabs">
              {[
                { id: 'editor',  label: 'Editor' },
                { id: 'split',   label: '⇄ Split' },
                { id: 'preview', label: 'Preview' },
              ].map(p => (
                <button
                  key={p.id}
                  className={`lpp-pane-tab ${activePane === p.id ? 'active' : ''}`}
                  onClick={() => setActivePane(p.id)}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="lpp-modal-header-right">
            {/* View mode */}
            <button className={`lpp-view-btn ${viewMode === 'desktop' ? 'active' : ''}`} onClick={() => setViewMode('desktop')} title="Desktop"><Monitor size={13} /></button>
            <button className={`lpp-view-btn ${viewMode === 'mobile' ? 'active' : ''}`} onClick={() => setViewMode('mobile')} title="Mobile"><Smartphone size={13} /></button>

            <div className="lpp-header-divider" />

            {/* Theme toggle */}
            <button
              className="lpp-theme-btn"
              onClick={toggleModalTheme}
              title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            >
              {isDark
                ? <><Sun size={12} /> Light</>
                : <><Moon size={12} /> Dark</>
              }
            </button>

            <div className="lpp-header-divider" />

            <button className={`lpp-action-btn ${copied ? 'copied' : ''}`} onClick={copyCode}>
              {copied ? <><Check size={12} /> Copied</> : <><Copy size={12} /> Copy</>}
            </button>
            <button className="lpp-action-btn lpp-run-action" onClick={runCode}>
              <RefreshCw size={12} className={isRefreshing ? 'lpp-spin' : ''} />
              Run
            </button>
            <button className="lpp-fullscreen-btn" onClick={() => setIsFullscreen(f => !f)} title="Toggle fullscreen">
              {isFullscreen ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
            </button>
            <button className="lpp-close-btn" onClick={onClose} title="Close (Esc)">
              <X size={15} />
            </button>
          </div>
        </div>

        {/* ── Hint bar ── */}
        <div className="lpp-hint-bar">
          <span>Press <kbd>Ctrl</kbd>+<kbd>Enter</kbd> to run · <kbd>Esc</kbd> to close</span>
          {isJsx && <span style={{ color: '#38bdf8' }}>JSX compiled via Babel Standalone</span>}
        </div>

        {/* ── Body ── */}
        <div className={`lpp-modal-body layout-${activePane}`}>

          {/* Editor */}
          {(activePane === 'editor' || activePane === 'split') && (
            <div className="lpp-editor-pane">
              <div className="lpp-pane-label">
                <span className="lpp-pane-label-dot lpp-dot-purple" />
                Editor
              </div>
              <div style={{ flex: 1, minHeight: 0, width: '100%', position: 'relative' }}>
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}>
                  <Editor
                    height="100%"
                    language={getMonacoLang(language)}
                    theme={isDark ? 'vs-dark' : 'light'}
                    value={editableCode}
                    onChange={(val) => setEditableCode(val)}
                    options={{
                      minimap: { enabled: false },
                      fontSize: 14,
                      fontFamily: "'Fira Code', 'Cascadia Code', Consolas, monospace",
                      scrollBeyondLastLine: false,
                      padding: { top: 16, bottom: 16 },
                      lineNumbersMinChars: 3,
                      wordWrap: 'on'
                    }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Divider */}
          {activePane === 'split' && <div className="lpp-split-divider" />}

          {/* Preview */}
          {(activePane === 'preview' || activePane === 'split') && (
            <div className="lpp-preview-pane">
              <div className="lpp-pane-label">
                <span className="lpp-pane-label-dot lpp-dot-green" />
                Output
                {isRefreshing && <span className="lpp-refreshing-badge">Refreshing…</span>}
              </div>
              <div className={`lpp-iframe-wrap ${viewMode}`}>
                {viewMode === 'mobile' ? (
                  <div className="lpp-phone-frame">
                    <div className="lpp-phone-notch" />
                    <iframe
                      ref={iframeRef}
                      srcDoc={srcdoc}
                      sandbox="allow-scripts"
                      className="lpp-iframe"
                      title="Live Preview"
                    />
                    <div className="lpp-phone-home" />
                  </div>
                ) : (
                  <iframe
                    ref={iframeRef}
                    srcDoc={srcdoc}
                    sandbox="allow-scripts"
                    className="lpp-iframe"
                    title="Live Preview"
                  />
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return createPortal(modal, document.body);
}
