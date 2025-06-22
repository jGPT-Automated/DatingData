import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function analyzeUserData(userData: any, message: string): Promise<string> {
  try {
    const systemPrompt = `You are a dating insights AI assistant. You have access to the user's Hinge dating data with these statistics:

- Total Matches: ${userData.totalMatches || 0}
- Total Conversations: ${userData.totalConversations || 0}
- Success Rate: ${userData.successRate || 0}%
- Average Messages per Conversation: ${userData.avgMessages || 0}
- You Liked First: ${userData.youLikedFirst || 0}
- They Liked First: ${userData.theyLikedFirst || 0}

Provide helpful, personalized insights about their dating patterns. Be encouraging but honest. Give actionable advice for improving their dating success. Keep responses conversational and under 200 words.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `${systemPrompt}\n\nUser question: ${message}`,
    });

    return response.text || "I couldn't analyze your data right now. Please try again.";
  } catch (error) {
    console.error("Gemini API error:", error);
    throw new Error("Failed to get AI insights. Please try again.");
  }
}