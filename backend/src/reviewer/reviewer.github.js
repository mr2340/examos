const axios = require('axios');

// Converts any GitHub URL format to raw content URL
function toRawUrl(url) {
  if (url.includes('raw.githubusercontent.com')) return url;
  return url
    .replace('github.com', 'raw.githubusercontent.com')
    .replace('/blob/', '/');
}

async function fetchFromGitHub(url) {
  try {
    const trimmedUrl = url.trim();
    const urlObj = new URL(trimmedUrl);
    const pathParts = urlObj.pathname.split('/').filter(Boolean);

    if (pathParts.length < 2) {
      throw new Error('Invalid GitHub URL. Must contain at least owner and repository name.');
    }

    const owner = pathParts[0];
    const repo = pathParts[1];
    
    // Check if the URL points to a specific file (contains "/blob/") or is raw
    const isSingleFile = trimmedUrl.includes('/blob/') || trimmedUrl.includes('raw.githubusercontent.com');

    if (isSingleFile) {
      const rawUrl = toRawUrl(trimmedUrl);
      console.log(`[GitHub] Fetching single file: ${rawUrl}`);
      const res = await axios.get(rawUrl, {
        timeout: 10000,
        headers: { 'Accept': 'text/plain' },
      });
      if (typeof res.data !== 'string') {
        throw new Error('URL did not return plain text. Make sure it links to a specific file.');
      }
      const filename = rawUrl.split('/').pop();
      return { code: res.data, filename };
    }

    // Otherwise, treat as a repository homepage or sub-folder
    // Construct path for the contents API
    let subPath = '';
    // If URL points to a subfolder like: https://github.com/owner/repo/tree/branch/subpath
    if (pathParts.length > 4 && pathParts[2] === 'tree') {
      subPath = pathParts.slice(4).join('/');
    }

    const contentsApiUrl = `https://api.github.com/repos/${owner}/${repo}/contents/${subPath}`;
    console.log(`[GitHub] Fetching repository contents from API: ${contentsApiUrl}`);

    const apiRes = await axios.get(contentsApiUrl, {
      timeout: 10000,
      headers: {
        'Accept': 'application/vnd.github.v3+json',
        'User-Agent': 'GHD-Academy-Project-Reviewer'
      }
    });

    let filesList = [];
    if (Array.isArray(apiRes.data)) {
      filesList = apiRes.data;
    } else if (apiRes.data && apiRes.data.type === 'file') {
      // Sometimes it resolves a single file even without '/blob/' in URL
      filesList = [apiRes.data];
    } else {
      throw new Error('Could not parse repository structure.');
    }

    // Filter list for actual files (not directories) and typical code extensions
    const allowedExts = ['.js','.jsx','.ts','.tsx','.py','.go','.java','.css','.html','.json','.php','.rb','.rs','.cpp','.c','.sql','.cs','.kt','.swift'];
    const codeFiles = filesList.filter(f => {
      if (f.type !== 'file') return false;
      const ext = '.' + f.name.split('.').pop().toLowerCase();
      return allowedExts.includes(ext);
    });

    if (codeFiles.length === 0) {
      throw new Error('No supported code files found in the specified path.');
    }

    // Fetch up to 5 files or until we hit ~12,000 characters raw limit (cleaner will trim to 7,000)
    let combinedCode = '';
    let fetchedCount = 0;
    const maxFilesToFetch = 5;

    for (const file of codeFiles) {
      if (fetchedCount >= maxFilesToFetch || combinedCode.length > 12000) break;
      
      try {
        console.log(`[GitHub] Fetching file content: ${file.download_url}`);
        const fileRes = await axios.get(file.download_url, {
          timeout: 5000,
          headers: { 'Accept': 'text/plain' }
        });
        
        if (typeof fileRes.data === 'string') {
          combinedCode += `\n\n// =========================================\n// File: ${file.path}\n// =========================================\n${fileRes.data}`;
          fetchedCount++;
        }
      } catch (fileErr) {
        console.warn(`[GitHub] Failed to fetch file ${file.name}: ${fileErr.message}`);
      }
    }

    if (combinedCode.trim().length === 0) {
      throw new Error('Failed to fetch content from the repository files.');
    }

    return {
      code: combinedCode.trim(),
      filename: `${repo}-repository`
    };

  } catch (err) {
    if (err.response?.status === 404) {
      throw new Error('GitHub resource not found. Check the URL or check if the repository is private.');
    }
    throw new Error(`Could not fetch GitHub repository: ${err.message}`);
  }
}

module.exports = { fetchFromGitHub };
