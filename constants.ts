
import { AnalysisType } from './types';

export const APP_NAME = "Ministério O Caminho";

export const ANALYSIS_OPTIONS = [
  { value: AnalysisType.EM_PAUTA, label: 'EM PAUTA', description: 'Rápida • 500 palavras (70% info / 25% análise / 5% apelo)' },
  { value: AnalysisType.ANALISE, label: 'ANÁLISE', description: 'Média • 1000 palavras (50% info / 45% análise / 5% apelo)' },
  { value: AnalysisType.DOSSIE, label: 'DOSSIÊ', description: 'Extensa • 2500 palavras (10% intro / 40% dev / 40% análise / 10% conclusão)' },
];

export const SOCIAL_LINKS_TEXT = `👉 Assista, reflita e compartilhe.

Não seja apenas espectador. Junte-se à comunidade que discerne os tempos.

🔗 TELEGRAM (Conteúdo em Primeira Mão)
https://t.me/o_caminho
🔗 WHATSAPP (Comunidade)
https://chat.whatsapp.com/Lq424cAVm8u...
🔗 INSTAGRAM (Comunidade e Discussões)
https://www.instagram.com/o_caminho_7
🔗 YOUTUBE (Notícias e Estudos)
https://www.youtube.com/@ocaminho7`;

export const STEPS_CONFIG = [
  { id: 0, name: "Início" },
  { id: 1, name: "Esboço" },
  { id: 2, name: "Áudio" },
  { id: 3, name: "Capa" },
  { id: 4, name: "Título" },
  { id: 5, name: "Descrição" },
  { id: 6, name: "Concluído" },
];
