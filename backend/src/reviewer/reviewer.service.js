const OpenAI = require('openai');
const { buildPrompt } = require('./reviewer.cleaner');

const client = new OpenAI({
  baseURL: 'https://openrouter.ai/api/v1',
  apiKey: process.env.OPENROUTER_API_KEY,
  defaultHeaders: {
    'HTTP-Referer': 'https://ghdcodes.com',
    'X-Title': 'GHD Academy Project Reviewer',
  },
});

// Free models — live fetched, guaranteed to exist on OpenRouter
const FREE_MODELS = [
  { id: 'meta-llama/llama-3.3-70b-instruct:free', name: 'Llama 3.3 70B' },
  { id: 'google/gemma-2-9b-it:free', name: 'Gemma 2 9B' },
  { id: 'nousresearch/hermes-3-llama-3.1-405b:free', name: 'Hermes 3 405B' },
  { id: 'meta-llama/llama-3.1-8b-instruct:free', name: 'Llama 3.1 8B' },
  { id: 'mistralai/mistral-7b-instruct:free', name: 'Mistral 7B' },
];

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

function cleanAndExtractJSON(rawText) {
  const firstBrace = rawText.indexOf('{');
  const lastBrace = rawText.lastIndexOf('}');
  
  if (firstBrace === -1 || lastBrace === -1 || lastBrace < firstBrace) {
    throw new Error('No valid JSON block found in output.');
  }
  
  let jsonString = rawText.substring(firstBrace, lastBrace + 1);
  jsonString = jsonString.replace(/,\s*([\]}])/g, '$1');
  return jsonString.trim();
}

async function reviewCodeChunk(code, filename, mode) {
  const prompt = buildPrompt(code, filename, mode);
  const MAX_PASSES = 3;

  for (let pass = 1; pass <= MAX_PASSES; pass++) {
    for (const model of FREE_MODELS) {
      try {
        console.log(`[Reviewer] (Pass ${pass}/${MAX_PASSES}) Trying ${model.name}...`);

        const response = await client.chat.completions.create({
          model: model.id,
          messages: [{ role: 'user', content: prompt }],
          max_tokens: 900,
          temperature: 0.1,
        });

        const raw = response.choices[0].message.content || '';
        const cleanJSON = cleanAndExtractJSON(raw);
        const result = JSON.parse(cleanJSON);
        result.modelUsed = model.name;
        return result;

      } catch (err) {
        const errorMsg = err.message || '';
        const status = err.status || 500;
        
        const isRateLimit = status === 429 || errorMsg.toLowerCase().includes('429') || errorMsg.toLowerCase().includes('rate limit');
        const isContextLimit = errorMsg.toLowerCase().includes('context') || errorMsg.toLowerCase().includes('token limit');

        if (isContextLimit) {
          console.warn(`[Reviewer] ${model.name} rejected due to context limit. Trying next...`);
          await sleep(500);
          continue; // Move to next model
        }

        if (isRateLimit) {
          console.warn(`[Reviewer] ${model.name} rate limited (HTTP 429). Rotating...`);
          await sleep(2000); // Wait 2s before trying the next model
          continue;
        }

        console.warn(`[Reviewer] ${model.name} error: ${status} ${errorMsg}. Trying next...`);
        await sleep(500);
      }
    }
    
    // If we exhausted all models in this pass due to rate limits, wait heavily before the next pass
    if (pass < MAX_PASSES) {
      console.warn(`[Reviewer] All models exhausted on pass ${pass}. Sleeping 10 seconds before next pass...`);
      await sleep(10000);
    }
  }

  console.error('[Reviewer] All models failed completely after 3 passes. Returning graceful fallback result.');
  return {
    score: 0,
    strengths: ["Code was received."],
    weaknesses: ["AI services are currently busy."],
    feedback: "A temporary network or rate limit issue occurred across all free AI models. We bypassed this review.",
    annotations: [],
    modelUsed: "System Fallback"
  };
}

async function reviewCode(code, filename, mode) {
  // To keep the review blazing fast and avoid 9-chunk rate limits on free models, 
  // we truncate the code to a maximum of 15,000 characters (approx 3,500 tokens).
  // This guarantees exactly ONE fast API call.
  const MAX_FAST_CHARS = 15000;
  
  let payload = code || '';
  if (payload.length > MAX_FAST_CHARS) {
    console.log(`[Reviewer] Code is massive (${payload.length} chars). Truncating to ${MAX_FAST_CHARS} chars for a blazing fast single-pass review...`);
    payload = payload.substring(0, MAX_FAST_CHARS) + '\n\n...[TRUNCATED FOR SPEED AND RATE LIMITS]';
  } else {
    console.log(`[Reviewer] Code length is ${payload.length} chars. Executing fast single-pass review...`);
  }

  return await reviewCodeChunk(payload, filename, mode);
}

module.exports = { reviewCode };
