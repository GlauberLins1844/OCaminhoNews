
import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { AnalysisType, Step, ArticleData, HistoryItem } from './types';
import { ANALYSIS_OPTIONS, APP_NAME, SOCIAL_LINKS_TEXT, STEPS_CONFIG } from './constants';
import * as geminiService from './services/geminiService';
import { Logo } from './components/Logo';
import { StepIndicator } from './components/StepIndicator';
import { StepContainer } from './components/StepContainer';
import { LoadingSpinner } from './components/LoadingSpinner';
import { RedoIcon } from './components/icons/RedoIcon';
import { CheckIcon } from './components/icons/CheckIcon';
import { DownloadIcon } from './components/icons/DownloadIcon';

const initialData: ArticleData = {
  topic: '',
  analysisType: AnalysisType.EM_PAUTA,
  angle: '',
  outline: '',
  fullText: '',
  optimizedText: '',
  audioUrl: null,
  coverImageOptions: [],
  selectedCoverImage: null,
  titleOptions: [],
  selectedTitle: null,
  description: '',
};

export default function App() {
  const [currentStep, setCurrentStep] = useState<Step>(Step.INPUT);
  const [data, setData] = useState<ArticleData>(initialData);
  const [feedback, setFeedback] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);

  useEffect(() => {
    const savedHistory = localStorage.getItem('caminho_history');
    if (savedHistory) {
      setHistory(JSON.parse(savedHistory));
    }
  }, []);

  const updateHistory = (item: HistoryItem) => {
    const newHistory = [item, ...history];
    setHistory(newHistory);
    localStorage.setItem('caminho_history', JSON.stringify(newHistory));
  };

  const handleStepClick = (step: Step) => {
    if (step < currentStep) {
      setCurrentStep(step);
      setError(null); // Clear errors when navigating back
    }
  };

  const handleNext = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      switch (currentStep) {
        case Step.INPUT:
          const outline = await geminiService.generateOutline(data.topic, data.analysisType, data.angle);
          setData(d => ({ ...d, outline }));
          setCurrentStep(Step.OUTLINE);
          break;
        case Step.OUTLINE:
          const optimizedText = await geminiService.writeAndOptimizeTextForTTS(data.outline, data.analysisType);
          const fullText = optimizedText
            .replace(/\[\/ênfase\]/g, '')
            .replace(/\[[^\]]+\]/g, '');
          const audioUrl = await geminiService.generateTTS(optimizedText, data.analysisType);
          setData(d => ({ ...d, fullText, optimizedText, audioUrl }));
          setCurrentStep(Step.AUDIO);
          break;
        case Step.AUDIO:
          const images = await geminiService.generateImages(data.topic);
          setData(d => ({ ...d, coverImageOptions: images }));
          setCurrentStep(Step.IMAGE);
          break;
        case Step.IMAGE:
          if (!data.selectedCoverImage) {
             setError("Por favor, selecione uma imagem de capa.");
             setIsLoading(false);
             return;
          }
          const titles = await geminiService.generateTitles(data.topic);
          setData(d => ({ ...d, titleOptions: titles }));
          setCurrentStep(Step.TITLE);
          break;
        case Step.TITLE:
            if (!data.selectedTitle) {
                setError("Por favor, selecione um título.");
                setIsLoading(false);
                return;
            }
          const description = await geminiService.generateDescription(data.selectedTitle, data.topic);
          setData(d => ({ ...d, description }));
          setCurrentStep(Step.DESCRIPTION);
          break;
        case Step.DESCRIPTION:
            const newHistoryItem: HistoryItem = {
                id: new Date().toISOString(),
                title: data.selectedTitle || 'Título não definido',
                fullText: data.fullText,
                description: data.description,
                timestamp: new Date().toLocaleString('pt-BR'),
            };
            updateHistory(newHistoryItem);
            setCurrentStep(Step.COMPLETE);
            break;
      }
    } catch (e) {
      setError("Ocorreu um erro ao processar sua solicitação. Tente novamente.");
      console.error(e);
    } finally {
      setIsLoading(false);
      setFeedback('');
    }
  }, [currentStep, data]);

  const handleStartNew = () => {
    setData(initialData);
    setCurrentStep(Step.INPUT);
  };
  
  const handleRedo = () => {
    // This is a placeholder for re-generation logic.
    // In a real app, you would call the geminiService again with the feedback.
    alert(`Refazendo com o feedback: "${feedback}"`);
    handleNext();
  };

  const renderContent = () => {
    switch (currentStep) {
      case Step.INPUT:
        return (
          <>
            <h2 className="text-xl font-semibold text-gray-700 mb-4">1. Defina o Tema da Matéria</h2>
            <div className="space-y-6">
              <div>
                <label htmlFor="topic" className="block text-sm font-medium text-gray-600">Tema ou URL da Notícia</label>
                <input type="text" id="topic" value={data.topic} onChange={e => setData({...data, topic: e.target.value})} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-red-500 focus:border-red-500"/>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600">Formato da Abordagem</label>
                <div className="mt-2 space-y-2">
                  {ANALYSIS_OPTIONS.map(opt => (
                     <div key={opt.value} onClick={() => setData({...data, analysisType: opt.value})} className={`p-3 border rounded-lg cursor-pointer transition-all ${data.analysisType === opt.value ? 'bg-red-50 border-red-700 ring-2 ring-red-600' : 'bg-white border-gray-300 hover:border-gray-400'}`}>
                        <p className={`font-bold ${data.analysisType === opt.value ? 'text-red-800' : 'text-gray-800'}`}>{opt.label}</p>
                        <p className={`text-sm ${data.analysisType === opt.value ? 'text-red-700' : 'text-gray-600'}`}>{opt.description}</p>
                     </div>
                  ))}
                </div>
              </div>
              <div>
                <label htmlFor="angle" className="block text-sm font-medium text-gray-600">Linha de Análise (Opcional)</label>
                <textarea id="angle" rows={3} value={data.angle} onChange={e => setData({...data, angle: e.target.value})} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-red-500 focus:border-red-500" placeholder="Ex: focar nas implicações para a liberdade religiosa..."></textarea>
              </div>
            </div>
          </>
        );
      case Step.OUTLINE:
        return (
            <>
                <h2 className="text-xl font-semibold text-gray-700 mb-4">2. Revisão do Esboço</h2>
                <div className="p-4 bg-white rounded-md border border-gray-200 whitespace-pre-wrap font-mono text-sm text-gray-800">{data.outline}</div>
            </>
        );
      case Step.AUDIO:
          return (
              <>
                  <h2 className="text-xl font-semibold text-gray-700 mb-4">3. Revisão do Áudio</h2>
                  <div className="space-y-4">
                      <audio controls src={data.audioUrl || ''} className="w-full"></audio>
                      <details className="p-3 bg-white rounded-md border border-gray-200">
                          <summary className="cursor-pointer font-medium text-gray-700">Ver transcrição completa</summary>
                          <p className="mt-2 whitespace-pre-wrap text-sm text-gray-800">{data.fullText}</p>
                      </details>
                  </div>
              </>
          );
      case Step.IMAGE:
          return (
              <>
                  <h2 className="text-xl font-semibold text-gray-700 mb-4">4. Escolha a Imagem de Capa</h2>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {data.coverImageOptions.map((img, i) => (
                          <div key={i} onClick={() => setData(d => ({...d, selectedCoverImage: img}))} className={`relative rounded-lg overflow-hidden border-4 cursor-pointer transition-all ${data.selectedCoverImage === img ? 'border-red-700' : 'border-transparent'}`}>
                              <img src={img} alt={`Opção de capa ${i+1}`} className="w-full h-auto aspect-[9/16] object-cover" />
                          </div>
                      ))}
                  </div>
              </>
          );
      case Step.TITLE:
            return (
                <>
                    <h2 className="text-xl font-semibold text-gray-700 mb-4">5. Escolha o Título</h2>
                    <div className="space-y-3">
                        {data.titleOptions.map((title, i) => (
                           <div key={i} onClick={() => setData(d => ({...d, selectedTitle: title}))} className={`p-4 border rounded-lg cursor-pointer transition-all ${data.selectedTitle === title ? 'bg-red-50 border-red-700 ring-2 ring-red-600' : 'bg-white border-gray-300 hover:border-gray-400'}`}>
                               <p className="font-semibold text-gray-800">{title.split(' | ')[0]}</p>
                               <p className="text-sm text-gray-600">{title.split(' | ')[1]}</p>
                               <p className="text-sm font-bold text-red-800 mt-1">{title.split(' | ')[2]}</p>
                           </div>
                        ))}
                    </div>
                </>
            );
       case Step.DESCRIPTION:
             return (
                <>
                    <h2 className="text-xl font-semibold text-gray-700 mb-4">6. Revisão da Descrição</h2>
                    <div className="p-4 bg-white rounded-md border border-gray-200 whitespace-pre-wrap text-sm text-gray-800">{data.description}</div>
                </>
             );
       case Step.COMPLETE:
            return (
                <div className="text-center">
                    <CheckIcon className="w-20 h-20 text-green-500 mx-auto mb-4" />
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">Ciclo Concluído!</h2>
                    <p className="text-gray-600 mb-6">Sua matéria foi gerada e salva no histórico.</p>
                    <button onClick={handleStartNew} className="bg-red-700 text-white font-bold py-2 px-6 rounded-lg hover:bg-red-800 transition-colors">
                        Iniciar Nova Matéria
                    </button>
                </div>
            );
      default:
        return null;
    }
  };
  
   const renderActions = () => {
    if (isLoading) {
        return <div className="flex justify-center"><LoadingSpinner /></div>;
    }
    if (currentStep === Step.INPUT) {
        return <button onClick={handleNext} disabled={!data.topic} className="w-full bg-red-700 text-white font-bold py-3 px-4 rounded-lg hover:bg-red-800 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed">Gerar Esboço</button>;
    }
    if (currentStep > Step.INPUT && currentStep < Step.COMPLETE) {
        const nextStepName = STEPS_CONFIG.find(s => s.id === currentStep + 1)?.name || 'Finalizar';
        const isDownloadable = currentStep === Step.AUDIO || (currentStep === Step.IMAGE && data.selectedCoverImage);
        
        return (
            <div className="space-y-4">
                 <div>
                    <label htmlFor="feedback" className="block text-sm font-medium text-gray-600">Solicitar Mudanças (Opcional)</label>
                    <textarea id="feedback" rows={2} value={feedback} onChange={e => setFeedback(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-red-500 focus:border-red-500" placeholder="Ex: Dar mais ênfase no aspecto profético..."></textarea>
                </div>
                <div className="flex flex-col sm:flex-row gap-3">
                    <button onClick={handleRedo} className="flex-1 flex items-center justify-center gap-2 bg-gray-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-gray-700 transition-colors">
                        <RedoIcon className="w-5 h-5" />
                        Refazer
                    </button>
                    {isDownloadable && (
                        <a 
                          href={currentStep === Step.AUDIO ? data.audioUrl! : data.selectedCoverImage!}
                          download={`caminho_asset_${new Date().getTime()}.${currentStep === Step.AUDIO ? 'wav' : 'jpg'}`}
                          className="flex-1 flex items-center justify-center gap-2 bg-blue-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors text-center"
                        >
                          <DownloadIcon className="w-5 h-5" />
                          Baixar
                        </a>
                    )}
                    <button onClick={handleNext} className="flex-1 flex items-center justify-center gap-2 bg-red-700 text-white font-bold py-3 px-4 rounded-lg hover:bg-red-800 transition-colors">
                        Aprovar e ir para {nextStepName}
                        <CheckIcon className="w-5 h-5" />
                    </button>
                </div>
            </div>
        )
    }
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-100 font-sans text-gray-900">
      <header className="bg-white/80 backdrop-blur-md shadow-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-3 flex items-center gap-4">
          <Logo />
          <h1 className="text-xl md:text-2xl font-bold text-gray-800 tracking-tight">{APP_NAME}</h1>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <StepIndicator currentStep={currentStep} onStepClick={handleStepClick} />
          
          <StepContainer>
            {renderContent()}
          </StepContainer>

          {error && <div className="mt-4 text-center text-red-600 bg-red-100 p-3 rounded-md">{error}</div>}

          <div className="mt-6">
            {renderActions()}
          </div>
        </div>

        <section className="max-w-4xl mx-auto mt-16">
            <h2 className="text-2xl font-bold text-gray-800 mb-4 border-b-2 border-red-700 pb-2">Histórico de Matérias</h2>
            {history.length === 0 ? (
                <p className="text-gray-600 bg-white p-6 rounded-lg shadow-sm text-center">Nenhuma matéria foi gerada ainda.</p>
            ) : (
                <div className="space-y-4">
                    {history.map(item => (
                        <details key={item.id} className="bg-white p-4 rounded-lg shadow-sm transition-shadow hover:shadow-md">
                            <summary className="cursor-pointer font-semibold text-gray-800 flex justify-between items-center">
                                <span>{item.title}</span>
                                <span className="text-xs font-normal text-gray-500">{item.timestamp}</span>
                            </summary>
                            <div className="mt-4 pt-4 border-t border-gray-200 space-y-4">
                                <div>
                                    <h3 className="font-bold text-red-800 mb-2">Descrição (Redes Sociais)</h3>
                                    <pre className="text-sm bg-gray-50 p-3 rounded-md whitespace-pre-wrap font-sans">{item.description}</pre>
                                </div>
                                 <div>
                                    <h3 className="font-bold text-red-800 mb-2">Texto Completo</h3>
                                    <pre className="text-sm bg-gray-50 p-3 rounded-md whitespace-pre-wrap font-sans h-48 overflow-y-auto">{item.fullText}</pre>
                                </div>
                            </div>
                        </details>
                    ))}
                </div>
            )}
        </section>
      </main>
    </div>
  );
}
