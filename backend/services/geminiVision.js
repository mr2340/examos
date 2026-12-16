const { GoogleGenAI } = require('@google/genai');
const fs = require('fs');

/**
 * Initialize Gemini Client using available API keys
 */
function getGeminiClient() {
  const keys = [
    process.env.GEMINI_API_KEY_1,
    process.env.GEMINI_API_KEY_2,
    process.env.GEMINI_API_KEY_3,
    process.env.GEMINI_API_KEY_4,
    process.env.GEMINI_API_KEY_5
  ].filter(Boolean);

  if (keys.length === 0) {
    throw new Error('No Gemini API Keys found in environment');
  }

  return new GoogleGenAI({ apiKey: keys[0] });
}

/**
 * Extract text from an image buffer using Gemini
 * @param {Buffer} buffer - Image buffer
 * @param {string} mimeType - e.g., 'image/jpeg', 'image/png'
 * @returns {Promise<string>} Extracted text
 */
async function extractTextFromImage(buffer, mimeType) {
  try {
    const ai = getGeminiClient();
    
    // We only need simple text extraction, gemini-2.5-flash is great for OCR
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        {
          role: 'user',
          parts: [
            { text: 'Extract all readable text from this image exactly as written. If there are diagrams, describe them briefly. If there is no text, just say "No text found."' },
            {
              inlineData: {
                data: buffer.toString("base64"),
                mimeType: mimeType
              }
            }
          ]
        }
      ]
    });

    return response.text;
  } catch (error) {
    console.error('Gemini Vision OCR Error:', error);
    throw new Error('Failed to extract text from image using AI Vision.');
  }
}

module.exports = {
  extractTextFromImage
};
