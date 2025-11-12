
export enum AnalysisType {
  EM_PAUTA = 'EM PAUTA',
  ANALISE = 'ANÁLISE',
  DOSSIE = 'DOSSIÊ',
}

export enum Step {
  INPUT,
  OUTLINE,
  AUDIO,
  IMAGE,
  TITLE,
  DESCRIPTION,
  COMPLETE
}

export interface ArticleData {
  topic: string;
  analysisType: AnalysisType;
  angle: string;
  outline: string;
  fullText: string;
  optimizedText: string;
  audioUrl: string | null;
  coverImageOptions: string[];
  selectedCoverImage: string | null;
  titleOptions: string[];
  selectedTitle: string | null;
  description: string;
}

export interface HistoryItem {
  id: string;
  title: string;
  fullText: string;
  description: string;
  timestamp: string;
}