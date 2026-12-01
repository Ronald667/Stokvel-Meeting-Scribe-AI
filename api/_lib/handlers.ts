import { GoogleGenAI, Type } from '@google/genai';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

export async function handleProcessMeeting(body: any) {
  const { audioBase64, mimeType, rawText, targetLanguage = 'English', meetingTitle, meetingType = 'General Meeting' } = body || {};

  let transcriptText = rawText || '';

  if (audioBase64) {
    const audioPart = {
      inlineData: {
        mimeType: mimeType || 'audio/webm',
        data: audioBase64,
      },
    };

    try {
      const transcribeResponse = await ai.models.generateContent({
        model: 'gemini-3.5-transcribe',
        contents: {
          parts: [
            audioPart,
            { text: "Please transcribe this meeting audio accurately. Note any speakers, discussions, decisions, attendees, and financial/stokvel amounts mentioned." }
          ],
        },
      });
      transcriptText = transcribeResponse.text || '[No audio transcription returned]';
    } catch (transcribeErr: any) {
      console.error('Transcription error:', transcribeErr);
      transcriptText = '[Error transcribing audio: ' + (transcribeErr.message || 'unknown error') + ']';
    }
  }

  if (!transcriptText || transcriptText.trim() === '') {
    throw new Error('No audio or text content provided for meeting processing.');
  }

  const prompt = `
You are an expert multilingual meeting secretary and Stokvel treasurer assistant in South Africa.
Analyze the following meeting transcript/notes and produce comprehensive, professional meeting minutes.
The output MUST be in JSON format matching the requested schema.
Target Language for the summary and minutes: ${targetLanguage} (Note: If targetLanguage is Sepedi/Northern Sotho, isiZulu, isiXhosa, Sesotho, Setswana, or Afrikaans, write the summary and key points fluently in that language, while keeping technical terms clear).
Meeting Type: ${meetingType}
Meeting Title: ${meetingTitle || 'Community / Stokvel Meeting'}

Transcript/Notes:
${transcriptText}

Provide structured output containing:
1. meetingTitle (string)
2. date (string, today's date or inferred from transcript)
3. attendees (array of strings, names of participants mentioned or identified)
4. language (string)
5. summary (string, executive summary of the meeting in ${targetLanguage})
6. transcript (string, clean formatted transcript or notes)
7. keyDiscussionPoints (array of objects: topic, details, speaker)
8. actionItems (array of objects: task, assignee, dueDate, priority)
9. decisionsMade (array of strings)
10. stokvelDetails (array of objects for savings/contributions if applicable: memberName, monthlyContribution, payoutReceived, arrears, notes)
11. sentiment (string, e.g. "Collaborative & Optimistic", "Formal & Constructive")
`;

  const analysisResponse = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          meetingTitle: { type: Type.STRING },
          date: { type: Type.STRING },
          attendees: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          language: { type: Type.STRING },
          summary: { type: Type.STRING },
          transcript: { type: Type.STRING },
          keyDiscussionPoints: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                topic: { type: Type.STRING },
                details: { type: Type.STRING },
                speaker: { type: Type.STRING },
              },
              required: ['topic', 'details'],
            },
          },
          actionItems: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                task: { type: Type.STRING },
                assignee: { type: Type.STRING },
                dueDate: { type: Type.STRING },
                priority: { type: Type.STRING },
              },
              required: ['task', 'assignee'],
            },
          },
          decisionsMade: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          stokvelDetails: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                memberName: { type: Type.STRING },
                monthlyContribution: { type: Type.STRING },
                payoutReceived: { type: Type.STRING },
                arrears: { type: Type.STRING },
                notes: { type: Type.STRING },
              },
              required: ['memberName'],
            },
          },
          sentiment: { type: Type.STRING },
        },
        required: ['meetingTitle', 'date', 'attendees', 'summary', 'keyDiscussionPoints', 'actionItems', 'decisionsMade'],
      },
    },
  });

  return JSON.parse(analysisResponse.text || '{}');
}

export async function handleTranslateMinutes(body: any) {
  const { minutesData, targetLanguage } = body || {};
  if (!minutesData || !targetLanguage) {
    throw new Error('Missing minutesData or targetLanguage');
  }

  const prompt = `
Translate the following meeting minutes object into ${targetLanguage}. Maintain the exact JSON structure with keys: meetingTitle, date, attendees, language, summary, transcript, keyDiscussionPoints (topic, details, speaker), actionItems (task, assignee, dueDate, priority), decisionsMade, stokvelDetails (memberName, monthlyContribution, payoutReceived, arrears, notes), sentiment.

Input Minutes:
${JSON.stringify(minutesData, null, 2)}
`;

  const translationResponse = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
    },
  });

  return JSON.parse(translationResponse.text || '{}');
}

export async function handleTTS(body: any) {
  const { text, voiceName = 'Kore', style = 'Professional meeting summary' } = body || {};
  if (!text) {
    throw new Error('Text required for TTS');
  }

  const response = await ai.models.generateContent({
    model: 'gemini-3.8-flash-lite-tts',
    contents: [
      {
        role: 'user',
        parts: [
          {
            text: text.slice(0, 1500),
            speechMetadata: { style },
          },
        ],
      },
    ],
    config: {
      responseModalities: ['AUDIO'],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName },
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!base64Audio) {
    throw new Error('Failed to generate speech audio from Gemini TTS.');
  }

  return { audioBase64: base64Audio, mimeType: 'audio/wav' };
}
