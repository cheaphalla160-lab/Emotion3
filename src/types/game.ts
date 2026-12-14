export type EmotionWord = 'scared' | 'angry' | 'happy';

export type GroupId = 'group1' | 'group2' | 'group3';

export type AppView = 'warmup' | 'game' | 'leaderboard';

export type RoundPhase = 'READY' | 'PLAYING' | 'SPEAK_CHECK' | 'ROUND_OVER';

export interface EmotionMeta {
  word: EmotionWord;
  label: string;
  zhHint: string;
  phonetic: string;
  exampleSentence: string;
  accentHex: string;
  softBgHex: string;
  borderHex: string;
  textHex: string;
}

export const EMOTION_DATA: Record<EmotionWord, EmotionMeta> = {
  scared: {
    word: 'scared',
    label: 'Scared',
    zhHint: '害怕的',
    phonetic: '/skerd/',
    exampleSentence: 'Oh no! The little bird is scared!',
    accentHex: '#6366F1',
    softBgHex: '#EEF2FF',
    borderHex: '#C7D2FE',
    textHex: '#4338CA',
  },
  angry: {
    word: 'angry',
    label: 'Angry',
    zhHint: '生气的',
    phonetic: '/ˈæŋɡri/',
    exampleSentence: 'Hmph! The red monster looks angry!',
    accentHex: '#EF4444',
    softBgHex: '#FEF2F2',
    borderHex: '#FECACA',
    textHex: '#B91C1C',
  },
  happy: {
    word: 'happy',
    label: 'Happy',
    zhHint: '开心的',
    phonetic: '/ˈhæpi/',
    exampleSentence: 'Yay! Smiling makes us feel happy!',
    accentHex: '#F59E0B',
    softBgHex: '#FFFBEB',
    borderHex: '#FDE68A',
    textHex: '#B45309',
  },
};

export interface GroupConfig {
  id: GroupId;
  title: string;
  shortLabel: string;
  subtitle: string;
  emotions: EmotionWord[];
  durationSec: number;
}

export const GAME_GROUPS: Record<GroupId, GroupConfig> = {
  group1: {
    id: 'group1',
    title: 'Group 1: Scared & Angry',
    shortLabel: 'Group 1',
    subtitle: '第一组 · scared, angry',
    emotions: ['scared', 'angry'],
    durationSec: 60,
  },
  group2: {
    id: 'group2',
    title: 'Group 2: Angry & Happy',
    shortLabel: 'Group 2',
    subtitle: '第二组 · angry, happy',
    emotions: ['angry', 'happy'],
    durationSec: 60,
  },
  group3: {
    id: 'group3',
    title: 'Bonus: All Three Emotions',
    shortLabel: 'All Three',
    subtitle: '综合挑战 · scared, angry, happy',
    emotions: ['scared', 'angry', 'happy'],
    durationSec: 60,
  },
};

export interface LeaderboardEntry {
  id: string;
  studentName: string;
  groupId: GroupId;
  groupLabel: string;
  score: number;
  hits: number;
  readAloudCount: number;
  accuracy: number;
  createdAt: string;
}

export interface SpeakChallenge {
  hitWord: EmotionWord;
  wasTarget: boolean;
  pointsEarned: number;
  promptText: string;
}
