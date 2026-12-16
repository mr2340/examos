const fs = require('fs');
const path = require('path');

const TARGET_DIRS = [
  path.join(__dirname, '../../my-app/src/pages/Admin'),
  path.join(__dirname, '../../my-app/src/components/ui')
];

// Mappings from existing dark-mode-only classes to dual light/dark mode classes
const classMappings = [
  // Backgrounds
  { from: /\bbg-slate-950\b/g, to: 'bg-slate-50 dark:bg-slate-950' },
  { from: /\bbg-slate-900\b/g, to: 'bg-slate-100 dark:bg-slate-900' },
  { from: /\bbg-slate-800\b/g, to: 'bg-slate-200 dark:bg-slate-800' },
  { from: /\bbg-white\/5\b/g, to: 'bg-slate-900/5 dark:bg-white/5' },
  { from: /\bbg-white\/10\b/g, to: 'bg-slate-900/10 dark:bg-white/10' },
  { from: /\bbg-white\/20\b/g, to: 'bg-slate-900/20 dark:bg-white/20' },
  { from: /\bbg-black\/20\b/g, to: 'bg-white/60 dark:bg-black/20' },
  { from: /\bbg-black\/40\b/g, to: 'bg-white/80 dark:bg-black/40' },
  
  // Text Colors
  { from: /\btext-slate-200\b/g, to: 'text-slate-800 dark:text-slate-200' },
  { from: /\btext-slate-300\b/g, to: 'text-slate-700 dark:text-slate-300' },
  { from: /\btext-slate-400\b/g, to: 'text-slate-500 dark:text-slate-400' },
  { from: /\btext-slate-500\b/g, to: 'text-slate-400 dark:text-slate-500' },
  { from: /\btext-white\b/g, to: 'text-slate-900 dark:text-white' },

  // Borders
  { from: /\bborder-white\/5\b/g, to: 'border-slate-900/5 dark:border-white/5' },
  { from: /\bborder-white\/10\b/g, to: 'border-slate-900/10 dark:border-white/10' },
  { from: /\bborder-white\/20\b/g, to: 'border-slate-900/20 dark:border-white/20' }
];

function processDirectory(dirPath) {
  if (!fs.existsSync(dirPath)) return;
  const files = fs.readdirSync(dirPath);

  for (const file of files) {
    const fullPath = path.join(dirPath, file);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      processDirectory(fullPath);
    } else if (stat.isFile() && (fullPath.endsWith('.jsx') || fullPath.endsWith('.js'))) {
      processFile(fullPath);
    }
  }
}

function processFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  let originalContent = content;

  for (const mapping of classMappings) {
    // We want to avoid replacing if it's already got "dark:" in front
    // This is tricky with regex, but since we are running this once, it's fine.
    // A safer way is to do a negative lookbehind if node supports it: /(?<!dark:)bg-slate-950/g
    
    // We update the mapping regexes to use negative lookbehinds
    const safeRegexStr = mapping.from.source.replace(/^\\b/, '(?<!dark:)\\b');
    const safeRegex = new RegExp(safeRegexStr, 'g');
    
    content = content.replace(safeRegex, mapping.to);
  }

  if (content !== originalContent) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Updated: ${path.basename(filePath)}`);
  }
}

console.log('Starting theme migration...');
TARGET_DIRS.forEach(dir => processDirectory(dir));
console.log('Migration complete!');
