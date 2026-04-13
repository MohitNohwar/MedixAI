const axios = require('axios');
const Tesseract = require('tesseract.js');
const fs = require('fs');

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';
let hasWarnedMissingGeminiKey = false;

const buildFallbackExtractedText = () => {
  const now = new Date().toISOString();
  return `OCR could not extract readable text from the uploaded document at ${now}. Please upload a clearer image/PDF or retry.`;
};

const buildFallbackSummary = (extractedText = '') => {
  const cleaned = String(extractedText).replace(/\s+/g, ' ').trim();
  if (!cleaned) {
    return 'Summary unavailable because no readable text was extracted from the document.';
  }

  const lower = cleaned.toLowerCase();
  const hints = [];
  if (/diabetes/.test(lower)) hints.push('possible diabetes history mentioned');
  if (/hypertension|blood pressure/.test(lower)) hints.push('possible hypertension context noted');
  if (/allerg/.test(lower)) hints.push('allergy information present');
  if (/medication|tablet|mg/.test(lower)) hints.push('medication details present');

  const excerpt = cleaned.slice(0, 240);
  return `Document-derived fallback summary: ${hints.length ? hints.join('; ') : 'clinical details detected but need physician review'}. Excerpt: "${excerpt}${cleaned.length > 240 ? '...' : ''}"`;
};

/**
 * Extracts text from image/document file using OCR (Tesseract)
 * @param {string} imagePath - Path to image file
 * @returns {Promise<string>} - Extracted text
 */
async function extractTextFromImage(imagePath) {
  try {
    const result = await Tesseract.recognize(imagePath, 'eng');
    const extractedText = result.data.text;
    
    // Return mock text if extraction is empty (for development)
    if (!extractedText || extractedText.trim().length === 0) {
      console.warn('OCR returned empty text - using fallback extracted text');
      return buildFallbackExtractedText();
    }
    
    return extractedText;
  } catch (error) {
    console.error('OCR extraction error:', error.message);
    console.warn('Using fallback extracted text due to OCR error');
    return buildFallbackExtractedText();
  }
}

/**
 * Summarizes medical document text using Gemini 2.5 API
 * @param {string} extractedText - Text extracted from document
 * @returns {Promise<string>} - Summary of document
 */
async function summarizeDocument(extractedText) {
  try {
    // If no API key, return mock summary for development
    if (!GEMINI_API_KEY) {
      if (!hasWarnedMissingGeminiKey) {
        console.warn('GEMINI_API_KEY not set - using fallback summary generation');
        hasWarnedMissingGeminiKey = true;
      }
      return buildFallbackSummary(extractedText);
    }

    const prompt = `You are a medical documentation specialist. Summarize this medical document into a clear, concise clinical summary (3-5 sentences).

Highlight:
- Key diagnoses or conditions
- Previous treatments or medications
- Relevant history
- Any important red flags

Medical Document:
${extractedText}`;

    const response = await axios.post(
      `${GEMINI_URL}?key=${GEMINI_API_KEY}`,
      {
        contents: [
          {
            parts: [{ text: prompt }]
          }
        ],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 300,
        }
      },
      {
        headers: { 'Content-Type': 'application/json' },
        timeout: 30000
      }
    );

    return response.data.candidates[0].content.parts[0].text;
  } catch (error) {
    console.error('Document summary service error:', error.message);
    // Fallback to transcript-based summary in development
    console.warn('Using fallback summary due to API error');
    return buildFallbackSummary(extractedText);
  }
}

module.exports = { extractTextFromImage, summarizeDocument };
