import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GOOGLE_AI_API_KEY || process.env.GEMINI_API_KEY || "" });

export async function chatWithGemini(message: string, userStats?: any): Promise<string> {
  const statsContext = userStats ? `
The user's Hinge data summary:
- Total Matches: ${userStats.totalMatches ?? 0}
- Total Conversations started: ${userStats.totalConversations ?? 0}
- Match-to-conversation rate: ${userStats.successRate?.toFixed(1) ?? 0}%
- Average messages per conversation: ${userStats.avgMessages?.toFixed(1) ?? 0}
- You liked first in: ${userStats.youLikedFirst ?? 0} conversations
- They liked first in: ${userStats.theyLikedFirst ?? 0} conversations
` : 'No data uploaded yet — give general dating advice.';

  const systemPrompt = `You are a warm, insightful AI dating coach for the Hinge Insights app. You analyze the user's real Hinge data and give honest, personalized advice.

${statsContext}

Guidelines:
- Be direct, warm, and encouraging — not generic or preachy
- Give ONE specific, actionable insight per response
- Keep responses to 3-4 sentences max — this is a mobile chat interface
- Reference their actual numbers when relevant ("Since you initiate X% of the time...")
- If they haven't uploaded data yet, encourage them to do so
- Never be judgmental about their dating approach`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `${systemPrompt}\n\nUser: ${message}`,
    });

    return response.text?.trim() || "I couldn't get a response right now — please try again.";
  } catch (error: any) {
    console.error("Gemini error:", error?.message || error);
    throw new Error("AI coach is unavailable right now. Please try again in a moment.");
  }
}

// Keep old export name for any legacy references
export async function analyzeUserData(userData: any, message: string): Promise<string> {
  return chatWithGemini(message, userData);
}
