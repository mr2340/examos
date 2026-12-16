import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Globe, Loader, Check, AlertTriangle, X, ChevronDown, ChevronRight } from 'lucide-react';

// ─── Language Definitions ──────────────────────────────────────────────────
export const COUNTRIES = [
  { code: 'us', name: 'United States', flagCode: 'us' },
  { code: 'ng', name: 'Nigeria', flagCode: 'ng' },
  { code: 'gh', name: 'Ghana', flagCode: 'gh' },
  { code: 'za', name: 'South Africa', flagCode: 'za' },
  { code: 'ke', name: 'Kenya', flagCode: 'ke' },
  { code: 'fr', name: 'France', flagCode: 'fr' }
];

export const LANGUAGES = [
  // US
  { code: 'en', name: 'English', nativeName: 'English', countryCode: 'us', targetLang: 'en' },
  // Nigeria
  { code: 'yo', name: 'Yoruba', nativeName: 'Yorùbá', countryCode: 'ng', targetLang: 'yo' },
  { code: 'ha', name: 'Hausa', nativeName: 'Hausa', countryCode: 'ng', targetLang: 'ha' },
  { code: 'ig', name: 'Igbo', nativeName: 'Igbo', countryCode: 'ng', targetLang: 'ig' },
  // Ghana
  { code: 'ak', name: 'Akan (Twi)', nativeName: 'Twi', countryCode: 'gh', targetLang: 'ak' },
  { code: 'ee', name: 'Ewe', nativeName: 'Eʋegbe', countryCode: 'gh', targetLang: 'ee' },
  // South Africa
  { code: 'zu', name: 'Zulu', nativeName: 'isiZulu', countryCode: 'za', targetLang: 'zu' },
  { code: 'xh', name: 'Xhosa', nativeName: 'isiXhosa', countryCode: 'za', targetLang: 'xh' },
  { code: 'af', name: 'Afrikaans', nativeName: 'Afrikaans', countryCode: 'za', targetLang: 'af' },
  // Kenya
  { code: 'sw', name: 'Swahili', nativeName: 'Kiswahili', countryCode: 'ke', targetLang: 'sw' },
  // France
  { code: 'fr', name: 'French', nativeName: 'Français', countryCode: 'fr', targetLang: 'fr' }
];

export function getLangConfig(code) {
  return LANGUAGES.find(l => l.code === code) || LANGUAGES[0];
}

// ─── Translation helpers ───────────────────────────────────────────────────
function extractCodeBlocks(markdown) {
  const blocks = [];
  let cleaned = markdown;

  // Protect HTML tags and JSX
  cleaned = cleaned.replace(/<[^>]+>/g, (match) => {
    blocks.push(match);
    return ` __CODE_BLOCK_${blocks.length - 1}__ `;
  });

  // Protect multiline code blocks
  cleaned = cleaned.replace(/```[\s\S]*?```/g, (match) => {
    blocks.push(match);
    return `\n\n__CODE_BLOCK_${blocks.length - 1}__\n\n`;
  });
  
  // Protect inline code blocks
  cleaned = cleaned.replace(/`[^`]+`/g, (match) => {
    blocks.push(match);
    return ` __CODE_BLOCK_${blocks.length - 1}__ `;
  });

  return { cleaned, blocks };
}

function restoreCodeBlocks(text, blocks) {
  let result = text;
  blocks.forEach((block, i) => {
    // Also catch cases where translation API added spaces around underscores
    const regex = new RegExp(`\\s*_\\s*_\\s*CODE_BLOCK_${i}\\s*_\\s*_\\s*|__CODE_BLOCK_${i}__`, 'gi');
    result = result.replace(regex, block);
  });
  return result;
}

// Simple delay helper
const delay = ms => new Promise(res => setTimeout(res, ms));

async function translateWithGoogle(text, targetLang) {
  if (!text || !text.trim()) return text;
  if (targetLang === 'en') return text;
  
  // Max length per Google Translate free request is ~1500 chars, but let's be safe with 1000
  const MAX_CHARS = 1000;
  
  if (text.length > MAX_CHARS) {
    const chunks = [];
    let current = '';
    const sentences = text.split(/(?<=[.!?])\s+/);
    
    for (const sentence of sentences) {
      let remainingSentence = sentence;
      while (remainingSentence.length > MAX_CHARS) {
        const sliceLen = remainingSentence.lastIndexOf(' ', MAX_CHARS);
        const hardCut = sliceLen > 0 ? sliceLen : MAX_CHARS;
        
        if (current) {
          chunks.push(current.trim());
          current = '';
        }
        chunks.push(remainingSentence.substring(0, hardCut).trim());
        remainingSentence = remainingSentence.substring(hardCut).trim();
      }
      
      if ((current + (current ? ' ' : '') + remainingSentence).length > MAX_CHARS) {
        if (current) chunks.push(current.trim());
        current = remainingSentence;
      } else {
        current += (current ? ' ' : '') + remainingSentence;
      }
    }
    if (current) chunks.push(current.trim());
    
    if (chunks.length === 1 && chunks[0] === text) {
      chunks[0] = text.substring(0, MAX_CHARS);
      chunks.push(text.substring(MAX_CHARS));
    }
    
    // SEQUENTIAL TRANSLATION to avoid 429 Too Many Requests
    const translatedChunks = [];
    for (let i = 0; i < chunks.length; i++) {
      if (i > 0) await delay(300); // 300ms delay between chunks
      const result = await translateWithGoogle(chunks[i], targetLang);
      translatedChunks.push(result);
    }
    return translatedChunks.join(' ');
  }
  
  // Google Translate Professional Free Client Endpoint
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${targetLang}&dt=t&q=${encodeURIComponent(text)}`;
  
  const res = await fetch(url);
  if (!res.ok) {
    if (res.status === 429) throw new Error(`Google API Rate Limit (429). Please wait a moment.`);
    throw new Error(`Google API error: ${res.status}`);
  }
  const json = await res.json();
  
  let translatedText = '';
  if (json && json[0]) {
    json[0].forEach(item => {
      if (item[0]) translatedText += item[0];
    });
    return translatedText;
  }
  
  throw new Error('Translation failed: Invalid response format');
}

// ─── Floating Language Switcher (Right Side Panel) ────────────────────────
export function LanguageSwitcher({
  originalContent,
  courseId,
  lessonKey,
  onLanguageChange,
  currentLang,
}) {
  const [translatingLang, setTranslatingLang] = useState(null);
  const [error, setError] = useState(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [expandedCountry, setExpandedCountry] = useState('us');
  const cacheRef = useRef({});
  const panelRef = useRef(null);

  const getCacheKey = (lang) => `ghd_trans_${courseId}_${lessonKey}_${lang}`;

  const handleSelectLang = useCallback(async (lang, force = false) => {
    setError(null);
    if (lang.code === currentLang && !force) return;
    if (lang.code === 'en') {
      onLanguageChange('en', originalContent);
      return;
    }
    const cacheKey = `${lessonKey}_${lang.code}`;
    if (cacheRef.current[cacheKey]) {
      onLanguageChange(lang.code, cacheRef.current[cacheKey]);
      return;
    }
    try {
      const stored = localStorage.getItem(getCacheKey(lang.code));
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.content) {
          cacheRef.current[cacheKey] = parsed.content;
          onLanguageChange(lang.code, parsed.content);
          return;
        }
      }
    } catch { }

    setTranslatingLang(lang.code);
    try {
      const { cleaned, blocks } = extractCodeBlocks(originalContent || '');
      const translated = await translateWithGoogle(cleaned, lang.targetLang);
      const restored = restoreCodeBlocks(translated, blocks);
      cacheRef.current[cacheKey] = restored;
      try {
        localStorage.setItem(getCacheKey(lang.code), JSON.stringify({ content: restored, ts: Date.now() }));
      } catch { }
      onLanguageChange(lang.code, restored);
    } catch (err) {
      setError(`Translation unavailable (${err.message})`);
      onLanguageChange('en', originalContent);
    } finally {
      setTranslatingLang(null);
    }
  }, [currentLang, originalContent, lessonKey, courseId, onLanguageChange]);

  // Auto-translate if user navigates to a new lesson while a foreign language is active
  useEffect(() => {
    if (currentLang !== 'en' && originalContent) {
      const langConfig = getLangConfig(currentLang);
      // Ensure we don't trigger if already translating
      if (translatingLang !== currentLang) {
         handleSelectLang(langConfig, true);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lessonKey, originalContent]); // Intentional: only trigger on lesson/content change

  const activeLangConfig = getLangConfig(currentLang);
  const activeCountry = COUNTRIES.find(c => c.code === activeLangConfig.countryCode) || COUNTRIES[0];

  return (
    <>
      <style>{`
        .ls-float-country-group {
          display: flex; flex-direction: column; width: 100%;
        }
        .ls-float-lang-sublist {
          display: flex; flex-direction: column; gap: 2px;
          padding: 4px 8px 4px 34px;
          background: rgba(0,0,0,0.1); border-radius: 0 0 8px 8px;
        }
        .light-mode .ls-float-lang-sublist { background: rgba(0,0,0,0.03); }
        .ls-float-sub-item {
          display: flex; align-items: center; justify-content: space-between;
          padding: 6px 8px; border-radius: 6px; border: none; background: transparent;
          color: rgba(255,255,255,0.6); font-size: 0.72rem; cursor: pointer; transition: all 0.2s;
        }
        .light-mode .ls-float-sub-item { color: #64748b; }
        .ls-float-sub-item:hover { background: rgba(139,92,246,0.15); color: #fff; }
        .light-mode .ls-float-sub-item:hover { background: rgba(124,58,237,0.1); color: #1e293b; }
        .ls-float-sub-item.active { background: rgba(139,92,246,0.3); color: #c4b5fd; font-weight: 600; }
        .light-mode .ls-float-sub-item.active { background: rgba(124,58,237,0.15); color: #7c3aed; }
        
        .ls-country-chevron { margin-left: auto; color: rgba(255,255,255,0.4); }
        .light-mode .ls-country-chevron { color: #94a3b8; }
        
        .ls-float-sub-left {
          display: flex; align-items: center; gap: 6px;
        }
      `}</style>
      <div
        className={`ls-float-panel ${isExpanded ? 'expanded' : ''}`}
        ref={panelRef}
        onMouseEnter={() => setIsExpanded(true)}
        onMouseLeave={() => { setIsExpanded(false); }}
      >
        {/* ── Collapsed: Globe icon + active flag ── */}
        <div className="ls-float-header">
          <Globe size={13} className="ls-globe-icon" />
          {!isExpanded && (
            <img
              src={`https://flagcdn.com/w40/${activeCountry.flagCode}.png`}
              alt={activeCountry.name}
              className="ls-float-active-flag"
            />
          )}
          {isExpanded && (
            <span className="ls-float-title">Languages</span>
          )}
        </div>

        {/* ── Country & Language Items ── */}
        <div className="ls-float-list" style={{ overflowY: 'auto', maxHeight: '400px' }}>
          {COUNTRIES.map(country => {
            const countryLangs = LANGUAGES.filter(l => l.countryCode === country.code);
            const isActiveCountry = country.code === activeCountry.code;
            const isCountryExpanded = expandedCountry === country.code;
            
            return (
              <div key={country.code} className="ls-float-country-group">
                <button
                  className={`ls-float-item ${isActiveCountry && !isExpanded ? 'active' : ''}`}
                  onClick={() => isExpanded && setExpandedCountry(isCountryExpanded ? null : country.code)}
                  title={country.name}
                >
                  <span className="ls-float-flag-wrap">
                    <img
                      src={`https://flagcdn.com/w40/${country.flagCode}.png`}
                      alt={country.name}
                      className="ls-float-flag"
                      loading="lazy"
                    />
                  </span>

                  <span className="ls-float-lang-info">
                    <span className="ls-float-lang-name">{country.name}</span>
                    <span className="ls-float-lang-native">{countryLangs.length} languages</span>
                  </span>

                  {isExpanded && (
                    <span className="ls-country-chevron">
                      {isCountryExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                    </span>
                  )}
                </button>

                {isExpanded && isCountryExpanded && (
                  <div className="ls-float-lang-sublist">
                    {countryLangs.map(lang => {
                      const isActiveLang = currentLang === lang.code;
                      const isLoading = translatingLang === lang.code;
                      const isCached = !!cacheRef.current[`${lessonKey}_${lang.code}`];

                      return (
                        <button
                          key={lang.code}
                          className={`ls-float-sub-item ${isActiveLang ? 'active' : ''}`}
                          onClick={() => handleSelectLang(lang)}
                          disabled={!!translatingLang}
                        >
                          <div className="ls-float-sub-left">
                            <img 
                              src={`https://flagcdn.com/w20/${country.flagCode}.png`} 
                              alt={country.name} 
                              style={{ width: '12px', height: '8px', borderRadius: '1px' }}
                            />
                            <span>{lang.name} <span style={{ opacity: 0.6, fontSize: '0.9em' }}>({lang.nativeName})</span></span>
                          </div>
                          
                          {/* Indicators */}
                          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            {isLoading && <Loader size={12} className="ls-float-spinner" />}
                            {isActiveLang && !isLoading && <Check size={12} className="ls-float-check" />}
                            {isCached && !isActiveLang && !isLoading && <span className="ls-float-cached-dot" style={{ width: 6, height: 6 }} />}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Error */}
        {error && isExpanded && (
          <div className="ls-float-error">
            <AlertTriangle size={11} />
            <span>{error}</span>
            <button onClick={() => setError(null)} className="ls-float-error-close"><X size={9} /></button>
          </div>
        )}
      </div>
    </>
  );
}
