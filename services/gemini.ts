
import { GoogleGenAI, Type, GenerateContentResponse, Modality } from "@google/genai";
import { Article, Topic } from "../types";

// Always use the correct initialization pattern from guidelines
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const expandTopic = async (topicName: string): Promise<string[]> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `You are an intelligence analyst. Expand the topic "${topicName}" into a list of 10 highly specific search keywords, including related entities, competitors, emerging sub-trends, and regulatory keywords. Return as a JSON array of strings only.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: { type: Type.STRING }
      }
    }
  });
  try {
    return JSON.parse(response.text || "[]");
  } catch {
    return [topicName];
  }
};

export const fetchTopicFeed = async (topicName: string, keywords: string[]): Promise<Article[]> => {
  const query = `Latest breaking news, deep reports, and strategic shifts in ${topicName} and related areas: ${keywords.join(", ")}. Prioritize high-signal sources.`;
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: query,
    config: {
      tools: [{ googleSearch: {} }],
    }
  });

  const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
  
  const synthesis = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Based on the latest search results for "${topicName}", generate a list of 8 distinct, high-impact news items or developments. 
    Rank them by a weighted score of Freshness, Source Credibility, and Topic Relevance.
    
    Each item MUST include:
    - title: Strategic headline
    - source: Source name
    - summary: 2-sentence what happened
    - whyItMatters: The strategic impact or 'so what'
    - whatsNext: Predictive insight or watch items
    - importance: 'low', 'medium', or 'high'
    - keyTakeaways: 3 specific bullet points
    - url: The source URL found in the grounding context
    
    Search results for context: ${JSON.stringify(groundingChunks)}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            title: { type: Type.STRING },
            source: { type: Type.STRING },
            summary: { type: Type.STRING },
            whyItMatters: { type: Type.STRING },
            whatsNext: { type: Type.STRING },
            importance: { type: Type.STRING, enum: ['low', 'medium', 'high'] },
            keyTakeaways: { type: Type.ARRAY, items: { type: Type.STRING } },
            url: { type: Type.STRING }
          },
          required: ['title', 'source', 'summary', 'whyItMatters', 'whatsNext', 'importance', 'keyTakeaways', 'url']
        }
      }
    }
  });

  try {
    const data = JSON.parse(synthesis.text || "[]");
    return data.map((item: any, idx: number) => ({
      ...item,
      id: item.id || `art-${Date.now()}-${idx}`,
      publishedAt: new Date().toISOString(),
      content: `${item.summary} ${item.whyItMatters} ${item.whatsNext} This intelligence was gathered from multiple search grounding points to provide a synthesized view of the current state of ${topicName}.`
    }));
  } catch (e) {
    console.error("Failed to parse synthesis", e);
    return [];
  }
};

export const generateBriefing = async (topic: Topic): Promise<any> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Generate a 'Daily Intelligence Briefing' for ${topic.name}. 
    Focus on: What changed today, the Top 3 Developments, and What to Watch Next.
    Recent Data: ${JSON.stringify(topic.feed.slice(0, 5))}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING },
          topDevelopments: { type: Type.ARRAY, items: { type: Type.STRING } },
          nextToWatch: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ['summary', 'topDevelopments', 'nextToWatch']
      }
    }
  });
  return JSON.parse(response.text || "{}");
};
