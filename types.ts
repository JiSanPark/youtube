
export interface AnalysisResult {
  tone: string;
  targetAudience: string;
  keyThemes: string[];
  suggestions: Suggestion[];
}

export interface Suggestion {
  topic: string;
  reasoning: string;
  potentialTitle: string;
}

export interface GeneratedScript {
  title: string;
  content: string;
}

export enum AppState {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  SHOWING_SUGGESTIONS = 'SHOWING_SUGGESTIONS',
  GENERATING_SCRIPT = 'GENERATING_SCRIPT',
  RESULT = 'RESULT'
}
