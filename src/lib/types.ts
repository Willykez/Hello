export interface Verse {
  book: string;
  chapter: number;
  verse: number;
  text: string;
  theme: string;
}

export interface ReadingPlan {
  id: string;
  title: string;
  description: string;
  durationDays: number;
  category: 'Anxiety' | 'Strength' | 'Hope' | 'Peace' | 'Wisdom' | 'Faith';
  verses: Verse[];
}

export interface PrayerItem {
  id: string;
  title: string;
  category: 'Family' | 'Health' | 'Personal' | 'Gratitude' | 'Community' | 'Guidance';
  description: string;
  isAnswered: boolean;
  createdAt: string;
  answeredAt?: string;
  updates: { id: string; date: string; note: string }[];
}

export interface JournalEntry {
  id: string;
  date: string;
  title: string;
  content: string;
  mood: 'Blessed' | 'Peaceful' | 'Reflective' | 'Seeking' | 'Joyful' | 'Heavy';
  verseRef?: string;
}

export interface DailyPrompt {
  id: string;
  question: string;
  category: string;
}
