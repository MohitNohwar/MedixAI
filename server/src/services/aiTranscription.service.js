const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const OPENAI_WHISPER_URL = 'https://api.openai.com/v1/audio/transcriptions';
let hasWarnedMissingOpenAIKey = false;

const buildFallbackTranscript = () => {
  const now = new Date().toISOString();
  return `Live speech-to-text is unavailable because OPENAI_API_KEY is not configured. Recorded at ${now}. Please use real-time browser transcription to capture nurse-patient conversation.`;
};

/**
 * Transcribes audio file using OpenAI Whisper API
 * @param {string|Buffer} audioInput - File path or buffer of audio file
 * @returns {Promise<string>} - Transcribed text
 */
async function transcribeAudio(audioInput) {
  try {
    // If no API key, return mock data for development
    if (!OPENAI_API_KEY) {
      if (!hasWarnedMissingOpenAIKey) {
        console.warn('OPENAI_API_KEY not set - using mock transcript for development');
        hasWarnedMissingOpenAIKey = true;
      }
      return buildFallbackTranscript();
    }

    const formData = new FormData();

    if (typeof audioInput === 'string') {
      formData.append('file', fs.createReadStream(audioInput));
    } else {
      formData.append('file', audioInput, 'audio.wav');
    }

    formData.append('model', 'whisper-1');
    formData.append('language', 'en');

    const response = await axios.post(OPENAI_WHISPER_URL, formData, {
      headers: {
        ...formData.getHeaders(),
        'Authorization': `Bearer ${OPENAI_API_KEY}`
      },
      timeout: 60000
    });

    return response.data.text;
  } catch (error) {
    console.error('Transcription service error:', error.message);
    // Fallback to mock data in development
    console.warn('Using mock transcript due to API error');
    return buildFallbackTranscript();
  }
}

module.exports = { transcribeAudio };
