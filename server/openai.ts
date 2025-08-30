import type { Request, Response } from 'express';

interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface OpenAIResponse {
  choices: Array<{
    message: {
      content: string;
    };
  }>;
}

export async function chatWithAI(req: Request, res: Response) {
  try {
    const { message, context } = req.body;

    if (!process.env.OPENAI_API_KEY) {
      return res.status(400).json({ 
        error: 'OpenAI API key not configured. Please add your API key to get AI insights.' 
      });
    }

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Create context-aware system message
    const systemMessage = `You are a helpful dating coach and data analyst specializing in Hinge dating insights. 
    
You help users understand their dating patterns and provide actionable advice to improve their dating success.

Key principles:
- Be encouraging and positive
- Provide specific, actionable advice
- Reference dating data patterns when relevant
- Keep responses concise but helpful
- Focus on improvement rather than criticism

${context ? `Context about the user's data: ${context}` : ''}`;

    const messages: ChatMessage[] = [
      { role: 'system', content: systemMessage },
      { role: 'user', content: message }
    ];

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages,
        max_tokens: 500,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error('OpenAI API error:', errorData);
      return res.status(500).json({ 
        error: 'Failed to get AI response. Please check your API key and try again.' 
      });
    }

    const data: OpenAIResponse = await response.json();
    const aiResponse = data.choices[0]?.message?.content;

    if (!aiResponse) {
      return res.status(500).json({ error: 'No response from AI' });
    }

    res.json({ response: aiResponse });

  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function generateInsight(req: Request, res: Response) {
  try {
    const { dataAnalysis, insightType } = req.body;

    if (!process.env.OPENAI_API_KEY) {
      return res.status(400).json({ 
        error: 'OpenAI API key not configured' 
      });
    }

    let prompt = '';
    
    switch (insightType) {
      case 'conversation_tips':
        prompt = `Based on this dating data analysis, provide 3 specific conversation tips to improve engagement: ${JSON.stringify(dataAnalysis)}`;
        break;
      case 'profile_optimization':
        prompt = `Based on this dating data analysis, provide 3 specific profile optimization suggestions: ${JSON.stringify(dataAnalysis)}`;
        break;
      case 'pattern_analysis':
        prompt = `Analyze these dating patterns and provide insights about what's working and what could be improved: ${JSON.stringify(dataAnalysis)}`;
        break;
      default:
        prompt = `Provide dating insights based on this data analysis: ${JSON.stringify(dataAnalysis)}`;
    }

    const messages: ChatMessage[] = [
      { 
        role: 'system', 
        content: 'You are a dating coach analyzing Hinge data. Provide specific, actionable insights. Keep responses under 200 words.' 
      },
      { role: 'user', content: prompt }
    ];

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages,
        max_tokens: 300,
        temperature: 0.8,
      }),
    });

    if (!response.ok) {
      throw new Error('OpenAI API request failed');
    }

    const data: OpenAIResponse = await response.json();
    const insight = data.choices[0]?.message?.content;

    res.json({ insight });

  } catch (error) {
    console.error('Insight generation error:', error);
    res.status(500).json({ error: 'Failed to generate insight' });
  }
}