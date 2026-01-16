
export interface Article {
  id: string;
  title: string;
  source: string;
  url: string;
  publishedAt: string;
  summary: string;
  importance: 'low' | 'medium' | 'high';
  keyTakeaways: string[];
  content: string;
  whyItMatters: string;
  whatsNext: string;
}

export interface Topic {
  id: string;
  name: string;
  keywords: string[];
  lastUpdated: string;
  feed: Article[];
}

export type VoiceState = 'idle' | 'listening' | 'thinking' | 'speaking' | 'paused' | 'interrupted';

export interface Briefing {
  id: string;
  date: string;
  topicName: string;
  summary: string;
  topDevelopments: string[];
  nextToWatch: string[];
}
