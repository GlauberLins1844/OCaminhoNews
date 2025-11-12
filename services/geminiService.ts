
import { GoogleGenAI } from '@google/genai';
import { AnalysisType } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Helper to convert base64 raw PCM audio to a playable/downloadable WAV blob URL
const pcmToWavBlobUrl = (base64Pcm: string): string => {
  const binaryString = atob(base64Pcm);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }

  const sampleRate = 24000;
  const numChannels = 1;
  const bitsPerSample = 16;
  const dataSize = bytes.length;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const byteRate = sampleRate * blockAlign;
  
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  const writeString = (view: DataView, offset: number, string: string) => {
    for (let i = 0; i < string.length; i++) {
      view.setUint8(offset + i, string.charCodeAt(i));
    }
  };

  writeString(view, 0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeString(view, 8, 'WAVE');
  writeString(view, 12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitsPerSample, true);
  writeString(view, 36, 'data');
  view.setUint32(40, dataSize, true);
  
  new Uint8Array(buffer, 44).set(bytes);
  
  const blob = new Blob([view], { type: 'audio/wav' });
  return URL.createObjectURL(blob);
}


export const generateOutline = async (topic: string, type: AnalysisType, angle: string): Promise<string> => {
  const prompt = `
    Você é um jornalista do "Ministério O Caminho". Sua missão é analisar notícias sob a ótica da Bíblia, do Espírito de Profecia (Ellen G. White) e dos Pioneiros Adventistas.
    
    Gere um esboço detalhado para uma matéria do tipo "${type}" sobre o seguinte tema: "${topic}".
    ${angle ? `A análise deve focar em: "${angle}".` : ''}

    O esboço deve seguir esta estrutura:
    
    **ESTRUTURA DA MATÉRIA: ${type}**
    
    **TEMA:** ${topic}
    
    **1. 5W1H (O Quê, Quem, Quando, Onde, Por Quê, Como):**
       - Descreva os fatos principais da notícia de forma objetiva.
    
    **2. ANÁLISE PROFÉTICA E BÍBLICA (Visão dos Pioneiros):**
       - **Conexão Bíblica:** Identifique versículos e narrativas bíblicas que se relacionam diretamente com o tema.
       - **Perspectiva do Espírito de Profecia:** Encontre princípios nos escritos de Ellen G. White que iluminam a situação.
       - **Armadilhas de Satanás:** Analise as táticas de engano, a raiz filosófica/ocultista e as potestades espirituais por trás do evento.
       - **Sinais dos Tempos:** Explique como este evento se encaixa no cenário dos últimos dias.
    
    **3. APLICAÇÃO E APELO:**
       - **Relevância Pessoal:** Responda: "Como isso interfere na minha vida hoje e na minha salvação?"
       - **Chamado à Reflexão:** Crie um apelo final à vigilância e ao preparo espiritual.
  `;
  
  const response = await ai.models.generateContent({ model: 'gemini-2.5-pro', contents: prompt });
  return response.text;
};

export const writeAndOptimizeTextForTTS = async (outline: string, type: AnalysisType): Promise<string> => {
    const wordCount = type === AnalysisType.EM_PAUTA ? 500 : type === AnalysisType.ANALISE ? 1000 : 2500;
    const prompt = `
    Você é um jornalista e roteirista do "Ministério O Caminho", especialista em criar narrativas de áudio impactantes. Sua tarefa é escrever uma matéria completa baseada no esboço fornecido, já incorporando anotações semânticas (marcadores de prosódia) para um motor de TTS (Text-to-Speech) neural.

    O objetivo é que o texto final seja lido por uma IA de forma leve, humanizada, fluida e cinematográfica, como um repórter ou narrador de documentário.

    **Esboço Aprovado:**
    ${outline}
    
    **Instruções de Redação:**
    1.  **Tipo de Matéria:** ${type} (aprox. ${wordCount} palavras).
    2.  **Linguagem:** Escreva de forma neural e pedagógica. Use linguagem simples e direta. O texto deve ser compreensível para pessoas com baixo grau acadêmico.
    3.  **Estrutura da Narração:**
        - Comece com uma pergunta instigante.
        - Logo após, inclua: "Seja bem-vindo a mais uma ${type.toLowerCase()} do Ministério O Caminho."
        - Desenvolva o conteúdo seguindo o esboço de forma fluida, como uma história.
        - Seja fiel às citações, deixando claro a fonte.
    4.  **Tom de Narração (aplicar com os comandos neurais):**
        - **EM PAUTA:** Estilo de hard news, informativo e direto. Use um ritmo médio e tom sério/informativo.
        - **ANÁLISE:** Estilo de documentário, mais pausado e reflexivo. Use pausas para criar suspense e ênfase. Tom sóbrio e analítico.
        - **DOSSIÊ:** Estilo cinematográfico, grandioso. Use ritmo lento, tom grave e pausas longas para efeito dramático.

    ---
    **PROTOCOLO DE PARAMETRIZAÇÃO SEMÂNTICA (Use durante a escrita):**

    - **Tom:** [tom:grave|neutro|alegre|sombrio|alto|baixo]
    - **Ritmo:** [ritmo:pausado|urgente|fluido|lento|rápido|médio]
    - **Emoção:** [emoção:séria|reflexiva|preocupada|convicta|admirada|indignada|triste|alegre]
    - **Ênfase:** [ênfase:leve|média|forte]...[/ênfase]
    - **Pausa:** [pausa:curta], [pausa:média], [pausa:longa].
    - **Intenção:** [intenção:narração|pergunta|aviso|ironia]
    - **Boas Práticas:** Use 1 comando a cada 2-3 frases. Comece com um template como \`[emoção:séria][ritmo:médio]\`.
    ---

    **TAREFA:**
    Escreva a matéria completa como um roteiro de áudio puro, com os comandos neurais de TTS integrados.
    **IMPORTANTE:** NÃO inclua títulos, subtítulos, separadores (---), ou qualquer formatação markdown (#, **). O resultado deve ser um parágrafo contínuo, um roteiro de narração pronto para ser lido em voz alta. Retorne APENAS este roteiro.
  `;
  const response = await ai.models.generateContent({ model: 'gemini-2.5-pro', contents: prompt });
  return response.text;
};


export const generateTTS = async (taggedText: string, type: AnalysisType): Promise<string> => {
    let voiceName: string;

    switch (type) {
        case AnalysisType.EM_PAUTA:
            voiceName = 'Kore'; // Voz masculina jovem e dinâmica
            break;
        case AnalysisType.ANALISE:
            voiceName = 'Puck'; // Voz feminina madura e firme
            break;
        case AnalysisType.DOSSIE:
            voiceName = 'Fenrir'; // Voz masculina grave e firme de um senhor
            break;
        default:
            voiceName = 'Kore';
    }

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: taggedText }] }],
        config: {
            responseModalities: ['AUDIO'],
            speechConfig: {
                voiceConfig: {
                    prebuiltVoiceConfig: { voiceName: voiceName },
                },
            },
        },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
        throw new Error("A geração de áudio falhou. Nenhum dado de áudio recebido.");
    }
    
    return pcmToWavBlobUrl(base64Audio);
};

export const generateImages = async (topic: string): Promise<string[]> => {
    const prompt = `Gere uma imagem de capa para uma matéria jornalística sobre "${topic}". O estilo deve ser cinematográfico, ultra-realista, com composição e iluminação dramáticas, similar a um pôster de filme de Hollywood. A imagem deve ser impactante e provocar curiosidade. O aspect ratio deve ser 9:16.`;
    
    const generateSingleImage = async () => {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: {
                parts: [{ text: prompt }],
            },
            config: {
                responseModalities: ['IMAGE'],
            },
        });
        const part = response?.candidates?.[0]?.content?.parts?.[0];
        if (part?.inlineData) {
            return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        }
        return null;
    };

    const imagePromises = [generateSingleImage(), generateSingleImage(), generateSingleImage()];
    const images = await Promise.all(imagePromises);
    
    return images.filter((img): img is string => img !== null);
};

export const generateTitles = async (topic: string): Promise<string[]> => {
    const prompt = `
        Crie 3 opções de títulos para uma matéria sobre "${topic}".
        Siga estritamente o formato: TÍTULO IMPACTANTE | Subtítulo instigador | #Hashtag1 #Hashtag2
        Cada título completo (incluindo subtítulo e hashtags) não deve exceder 100 caracteres.
        Retorne apenas os 3 títulos, cada um em uma nova linha, sem numeração ou marcadores.
    `;
    const response = await ai.models.generateContent({ model: 'gemini-2.5-flash', contents: prompt });
    return response.text.trim().split('\n').filter(t => t.length > 0);
};

export const generateDescription = async (title: string, topic: string): Promise<string> => {
    const prompt = `
        Crie uma descrição para um vídeo no YouTube/Instagram sobre o tema "${topic}", cujo título é "${title}".
        Use a estrutura abaixo, preenchendo as informações de forma dinâmica e engajadora.

        **Estrutura:**
        1. Inicie com uma pergunta de reflexão (emoji 🤔 no começo).
        2. Apresente o que o usuário vai encontrar na análise.
        3. Crie uma lista de 3 a 4 tópicos principais que serão tratados.
        4. Insira o versículo "E conhecereis a verdade, e a verdade vos libertará." - João 8:32.
        5. Termine com o bloco de texto padrão de links e chamada para ação.

        **Bloco de Texto Padrão (incluir no final):**
        👉 Assista, reflita e compartilhe.

        Não seja apenas espectador. Junte-se à comunidade que discerne os tempos.

        🔗 TELEGRAM (Conteúdo em Primeira Mão)
        https://t.me/o_caminho
        🔗 WHATSAPP (Comunidade)
        https://chat.whatsapp.com/Lq424cAVm8u...
        🔗 INSTAGRAM (Comunidade e Discussões)
        https://www.instagram.com/o_caminho_7
        🔗 YOUTUBE (Notícias e Estudos)
        https://www.youtube.com/@ocaminho7
    `;
    const response = await ai.models.generateContent({ model: 'gemini-2.5-flash', contents: prompt });
    return response.text;
};
