import { GoogleGenerativeAI } from '@google/generative-ai';

const promptBase = `You are an expert meeting analyst. Analyze the following meeting transcript or audio/video and return a comprehensive JSON response.

Return ONLY valid JSON with this exact structure (no markdown, no explanation):
{
  "title": "Brief meeting title (5-8 words)",
  "summary": "3-5 sentence plain-English summary of the entire meeting",
  "sentiment": "positive|neutral|negative|mixed",
  "sentimentScore": 0.85,
  "duration": "estimated duration like '45 min'",
  "speakers": [
    {
      "name": "Speaker Name",
      "initials": "SN",
      "talkTimePercent": 35,
      "messageCount": 12,
      "color": "#1D9E75"
    }
  ],
  "actionItems": [
    {
      "task": "Task description",
      "assignee": "Person name",
      "dueDate": "2024-12-31",
      "priority": "high|medium|low",
      "done": false
    }
  ],
  "keyDecisions": [
    "Decision 1 made during the meeting",
    "Decision 2 made during the meeting"
  ],
  "topicTags": ["tag1", "tag2", "tag3", "tag4", "tag5"],
  "transcript": [
    {
      "speaker": "Speaker Name",
      "initials": "SN",
      "message": "What they said",
      "timestamp": "00:01:23",
      "color": "#1D9E75"
    }
  ]
}

Rules:
- Extract ALL speakers from the transcript/audio
- Assign distinct colors to speakers from: #1D9E75, #534AB7, #D85A30, #E8A020, #2196F3, #E91E63, #9C27B0
- Calculate talk-time percentages that add up to 100
- Extract ALL action items with assignees and realistic due dates
- Extract ALL key decisions
- Generate 5-8 relevant topic tags
- Parse the content into individual messages with speaker, timestamp (estimate if not provided), and message
- sentimentScore is 0-1 (1=very positive)
- Be thorough and accurate`;

function extractDataFromText(text) {
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error('AI returned invalid response. Please try again.');
  try {
    return JSON.parse(jsonMatch[0]);
  } catch {
    throw new Error('Failed to parse AI response. Please try again.');
  }
}

export async function analyzeTranscript(transcript, apiKey, onStep) {
  const finalApiKey = apiKey || import.meta.env.VITE_GEMINI_API_KEY;
  if (!finalApiKey) throw new Error('Gemini API key is required. Please add it in Settings or .env file.');

  const genAI = new GoogleGenerativeAI(finalApiKey);
  const modelName = import.meta.env.VITE_GEMINI_MODEL || 'gemini-flash-latest';
  const model = genAI.getGenerativeModel({ model: modelName });

  onStep?.(1); // Parsing transcript

  const prompt = `${promptBase}\n\nTRANSCRIPT:\n${transcript}`;

  onStep?.(2); // AI analysis

  const result = await model.generateContent(prompt);
  const text = result.response.text();

  onStep?.(3); // Structuring data

  const data = extractDataFromText(text);

  onStep?.(4); // Done

  return {
    ...data,
    rawTranscript: transcript,
    wordCount: transcript.split(/\s+/).length,
  };
}

const fileToGenerativePart = async (file) => {
  const base64EncodedDataPromise = new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result.split(',')[1]);
    reader.readAsDataURL(file);
  });
  return {
    inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
  };
};

export async function analyzeMedia(file, apiKey, onStep) {
  const finalApiKey = apiKey || import.meta.env.VITE_GEMINI_API_KEY;
  if (!finalApiKey) throw new Error('Gemini API key is required. Please add it in Settings or .env file.');

  const genAI = new GoogleGenerativeAI(finalApiKey);
  const modelName = import.meta.env.VITE_GEMINI_MODEL || 'gemini-flash-latest';
  const model = genAI.getGenerativeModel({ model: modelName });

  onStep?.(1); // Reading file

  const filePart = await fileToGenerativePart(file);

  onStep?.(2); // AI analysis (this may take a while for large files)

  const result = await model.generateContent([promptBase, filePart]);
  const text = result.response.text();

  onStep?.(3); // Structuring data

  const data = extractDataFromText(text);

  onStep?.(4); // Done

  // Format the raw transcript based on the generated transcript
  const generatedTranscript = data.transcript.map(t => `${t.speaker}: ${t.message}`).join('\n\n');

  return {
    ...data,
    rawTranscript: generatedTranscript,
    wordCount: generatedTranscript.split(/\s+/).length,
  };
}

export async function generatePDFContent(meeting) {
  return meeting;
}
