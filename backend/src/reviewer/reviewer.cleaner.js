const crypto = require('crypto');

function cleanCode(code, maxChars = 200000) {
  if (!code) return '';

  let cleaned = code.toString();

  // 1. Remove base64 image strings
  cleaned = cleaned.replace(/data:image\/[a-zA-Z]*;base64,[^\"]+/g, '[IMAGE_REMOVED]');

  // 2. Remove standard multi-line comments (/* ... */)
  cleaned = cleaned.replace(/\/\*[\s\S]*?\*\//g, '');

  // 3. Remove single-line comments (// ..., # ..., -- ...) 
  // Excluding URLs like http://
  cleaned = cleaned.replace(/(?<!https?:)\/\/.*$/gm, ''); 
  cleaned = cleaned.replace(/#.*$/gm, ''); 
  cleaned = cleaned.replace(/--.*$/gm, ''); 

  // 4. Remove empty lines
  cleaned = cleaned.replace(/^\s*[\r\n]/gm, '');

  return cleaned.length > maxChars ? cleaned.substring(0, maxChars) + '\n...[TRUNCATED]' : cleaned;
}

function hashCode(code) {
  return crypto.createHash('sha256').update(code).digest('hex');
}

function buildPrompt(code, filename, mode) {
  const fileInfo = filename ? `File: ${filename}` : '';
  const modeInfo = mode === 'github' ? 'This code was fetched from a GitHub repository.' : '';

  return `You are a senior software engineer doing a concise code review.
${fileInfo}
${modeInfo}

Analyze the code and identify issues with a strict focus on language-specific best practices AND security:
- PHP: look for SQL injection, XSS, unescaped output, insecure direct object reference, deprecated functions.
- SQL: look for missing/inefficient indexes, injection risks, SELECT * performance issues, unsafe mutations.
- Swift: look for memory leaks/retain cycles ([weak self]), force unwrapping, thread safety/UI updates.
- C#/Kotlin/Java: look for resource leaks, thread safety, null safety, coroutine/async issues.
- Web (JS/TS/React): look for XSS, exposed API keys, inefficient rendering, missing deps.
- Security: Explicitly search for OWASP Top 10 vulnerabilities.

Return ONLY valid JSON. No markdown. No backticks. No explanation outside JSON.

{
  "score": <integer 0-100>,
  "vulnerabilities": ["<string describing security risk>"],
  "checklist": ["<actionable task string>"],
  "strengths": ["<string>"],
  "weaknesses": ["<string>"],
  "feedback": "<detailed paragraph of senior-level advice>",
  "annotations": [
    { 
      "line": <integer>, 
      "text": "<string>", 
      "type": "error" | "warning" | "info",
      "refactoredCode": "<string containing the precise corrected code snippet, omit if not applicable>"
    }
  ]
}

Max 5 annotations. Max 3 vulnerabilities. Max 5 checklist items.

Code:
${code}`;
}

module.exports = { cleanCode, hashCode, buildPrompt };
