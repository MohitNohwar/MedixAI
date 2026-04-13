const axios = require('axios');

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';
let hasWarnedMissingGeminiKey = false;

const buildFallbackSoapNotes = (transcript = '') => {
  const normalized = transcript.trim();
  const compact = normalized.replace(/\s+/g, ' ');
  const shortTranscript = compact.slice(0, 320);
  const lower = compact.toLowerCase();

  const mentionsHeadache = /headache|migraine/.test(lower);
  const mentionsFever = /fever|temperature/.test(lower);
  const mentionsCough = /cough|sputum/.test(lower);
  const mentionsPain = /pain|ache/.test(lower);
  const mentionsStress = /stress|anxious|anxiety/.test(lower);

  const symptoms = [];
  if (mentionsHeadache) symptoms.push('headache');
  if (mentionsFever) symptoms.push('fever');
  if (mentionsCough) symptoms.push('cough');
  if (mentionsPain) symptoms.push('pain');

  const subjective = normalized
    ? `Conversation-derived symptoms: ${symptoms.length ? symptoms.join(', ') : 'general discomfort'}. Patient/nurse transcript excerpt: "${shortTranscript}${compact.length > 320 ? '...' : ''}"`
    : 'No transcript content provided.';

  const objective = normalized
    ? 'Objective findings are limited from conversation-only input. No exam or vitals documented in transcript.'
    : 'No objective data available.';

  const assessment = normalized
    ? `Preliminary assessment based on conversation: likely symptomatic condition requiring clinical examination${mentionsStress ? '; stress may be a contributing factor' : ''}.`
    : 'Unable to assess without transcript.';

  const plan = normalized
    ? '1. Perform focused clinical exam and vitals. 2. Correlate symptoms with history and duration. 3. Provide symptomatic care guidance. 4. Arrange follow-up or escalation if symptoms worsen.'
    : 'Collect complete conversation and clinical details before generating plan.';

  return { subjective, objective, assessment, plan };
};

/**
 * Generates SOAP notes from transcript using Gemini 2.5 API
 * @param {string} transcript - Patient-nurse conversation transcript
 * @returns {Promise<Object>} - SOAP notes object with subjective, objective, assessment, plan
 */
async function generateSoapNotes(transcript) {
  try {
    // If no API key, return mock data for development
    if (!GEMINI_API_KEY) {
      if (!hasWarnedMissingGeminiKey) {
        console.warn('GEMINI_API_KEY not set - using mock SOAP notes for development');
        hasWarnedMissingGeminiKey = true;
      }
      return buildFallbackSoapNotes(transcript);
    }

    const prompt = `You are a medical documentation specialist. Analyze this patient-nurse conversation and generate SOAP notes.

Conversation:
${transcript}

Return ONLY valid JSON (no markdown, no extra text) with this exact format:
{
  "subjective": "Patient's reported symptoms, complaints, history, and narrative",
  "objective": "Vital signs, observations, measurements, findings from physical examination",
  "assessment": "Clinical impression, diagnosis, and clinical reasoning",
  "plan": "Treatment plan, medications, follow-ups, patient instructions"
}`;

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
          maxOutputTokens: 1000,
        }
      },
      {
        headers: { 'Content-Type': 'application/json' },
        timeout: 30000
      }
    );

    const content = response.data.candidates[0].content.parts[0].text;
    // Clean up the response in case it has markdown formatting
    const cleanedContent = content.replace(/```json\n?|```\n?/g, '').trim();
    const soapNotes = JSON.parse(cleanedContent);
    return soapNotes;
  } catch (error) {
    console.error('SOAP generation service error:', error.message);
    // Fallback to mock data in development
    console.warn('Using mock SOAP notes due to API error');
    return buildFallbackSoapNotes(transcript);
  }
}

module.exports = { generateSoapNotes };
