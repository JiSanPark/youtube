
import React, { useState, useCallback } from 'react';
import { AnalysisResult, AppState, Suggestion } from './types';
import { scriptService } from './services/geminiService';
import Button from './components/Button';
import Card from './components/Card';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [originalScript, setOriginalScript] = useState<string>('');
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<Suggestion | null>(null);
  const [generatedScript, setGeneratedScript] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (!originalScript.trim()) return;
    
    setError(null);
    setAppState(AppState.ANALYZING);
    try {
      const result = await scriptService.analyzeScript(originalScript);
      setAnalysis(result);
      setAppState(AppState.SHOWING_SUGGESTIONS);
    } catch (err: any) {
      setError(err.message || '분석 중 오류가 발생했습니다.');
      setAppState(AppState.IDLE);
    }
  };

  const handleSelectTopic = async (suggestion: Suggestion) => {
    if (!analysis) return;
    
    setSelectedTopic(suggestion);
    setAppState(AppState.GENERATING_SCRIPT);
    try {
      const script = await scriptService.generateScript(analysis.tone, suggestion.topic, suggestion.potentialTitle);
      setGeneratedScript(script);
      setAppState(AppState.RESULT);
    } catch (err: any) {
      setError(err.message || '대본 생성 중 오류가 발생했습니다.');
      setAppState(AppState.SHOWING_SUGGESTIONS);
    }
  };

  const handleReset = () => {
    setAppState(AppState.IDLE);
    setOriginalScript('');
    setAnalysis(null);
    setSelectedTopic(null);
    setGeneratedScript('');
    setError(null);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedScript);
    alert('대본이 클립보드에 복사되었습니다!');
  };

  const handleDownload = () => {
    const element = document.createElement('a');
    const file = new Blob([generatedScript], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `${selectedTopic?.potentialTitle || 'youtube_대본'}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="bg-red-600 p-1.5 rounded-lg">
              <i className="fa-brands fa-youtube text-white text-xl"></i>
            </div>
            <h1 className="font-bold text-xl tracking-tight text-slate-800 tracking-tighter">유튜브 대본 연금술사</h1>
          </div>
          {appState !== AppState.IDLE && (
            <Button variant="ghost" size="sm" onClick={handleReset} leftIcon={<i className="fa-solid fa-rotate-left"></i>}>
              처음부터 다시
            </Button>
          )}
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 mt-8">
        {/* Step-by-Step UI */}
        
        {/* Idle State: Input Area */}
        {appState === AppState.IDLE && (
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="text-center space-y-2 mb-8">
              <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">콘텐츠에 새 생명을 불어넣으세요</h2>
              <p className="text-slate-500 text-lg">기존 유튜브 대본을 붙여넣으면 AI가 새로운 주제를 추천하고 다음 히트 영상을 위한 대본을 써드립니다.</p>
            </div>
            
            <Card className="p-6">
              <label className="block text-sm font-semibold text-slate-700 mb-2">기존 대본 내용</label>
              <textarea
                className="w-full h-80 p-4 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition-all resize-none font-sans text-slate-800"
                placeholder="여기에 기존 유튜브 대본을 붙여넣으세요..."
                value={originalScript}
                onChange={(e) => setOriginalScript(e.target.value)}
              />
              <div className="mt-4 flex justify-between items-center">
                <span className="text-sm text-slate-400">{originalScript.length} 자 입력됨</span>
                <Button 
                  onClick={handleAnalyze} 
                  disabled={!originalScript.trim() || originalScript.length < 50}
                  className="w-full sm:w-auto"
                >
                  대본 분석 및 주제 추천받기
                </Button>
              </div>
              {originalScript.length > 0 && originalScript.length < 50 && (
                <p className="mt-2 text-xs text-red-500">더 정확한 분석을 위해 최소 50자 이상 입력해주세요.</p>
              )}
            </Card>
          </div>
        )}

        {/* Loading States */}
        {(appState === AppState.ANALYZING || appState === AppState.GENERATING_SCRIPT) && (
          <div className="flex flex-col items-center justify-center py-20 space-y-6">
            <div className="relative">
              <div className="w-16 h-16 border-4 border-slate-200 border-t-red-600 rounded-full animate-spin"></div>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                <i className={`fa-solid ${appState === AppState.ANALYZING ? 'fa-magnifying-glass-chart' : 'fa-pen-nib'} text-slate-400`}></i>
              </div>
            </div>
            <div className="text-center">
              <h3 className="text-xl font-bold text-slate-800">
                {appState === AppState.ANALYZING ? '스타일을 분석하는 중...' : '새로운 대본을 작성하는 중...'}
              </h3>
              <p className="text-slate-500 mt-1">
                {appState === AppState.ANALYZING 
                  ? '대본의 톤, 타겟 시청자 및 테마 패턴을 추출하고 있습니다.' 
                  : '전문적인 구조의 대본을 구성하고 있습니다. 잠시만 기다려주세요.'}
              </p>
            </div>
          </div>
        )}

        {/* Show Suggestions */}
        {appState === AppState.SHOWING_SUGGESTIONS && analysis && (
          <div className="space-y-8 animate-in fade-in duration-500">
            <div className="grid md:grid-cols-3 gap-6">
              <Card className="p-5 border-l-4 border-l-red-500">
                <h4 className="text-xs uppercase font-bold text-slate-400 tracking-wider mb-1">분석된 말투/톤</h4>
                <p className="text-lg font-semibold text-slate-800">{analysis.tone}</p>
              </Card>
              <Card className="p-5 border-l-4 border-l-blue-500">
                <h4 className="text-xs uppercase font-bold text-slate-400 tracking-wider mb-1">타겟 시청자</h4>
                <p className="text-lg font-semibold text-slate-800">{analysis.targetAudience}</p>
              </Card>
              <Card className="p-5 border-l-4 border-l-emerald-500">
                <h4 className="text-xs uppercase font-bold text-slate-400 tracking-wider mb-1">주요 키워드</h4>
                <div className="flex flex-wrap gap-1 mt-1">
                  {analysis.keyThemes.map((theme, i) => (
                    <span key={i} className="bg-slate-100 text-slate-600 text-[10px] px-2 py-0.5 rounded-full font-medium">
                      {theme}
                    </span>
                  ))}
                </div>
              </Card>
            </div>

            <div className="space-y-4">
              <h3 className="text-2xl font-bold text-slate-900">추천 다음 영상 주제</h3>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {analysis.suggestions.map((item, index) => (
                  <Card 
                    key={index} 
                    hoverable 
                    className="p-6 flex flex-col h-full group"
                    onClick={() => handleSelectTopic(item)}
                  >
                    <div className="mb-4">
                      <span className="inline-block p-2 bg-red-50 text-red-600 rounded-lg group-hover:bg-red-600 group-hover:text-white transition-colors">
                        <i className="fa-solid fa-lightbulb"></i>
                      </span>
                    </div>
                    <h4 className="text-lg font-bold text-slate-800 mb-2 leading-tight">{item.potentialTitle}</h4>
                    <p className="text-slate-500 text-sm flex-grow">{item.reasoning}</p>
                    <div className="mt-6 pt-4 border-t border-slate-100 flex items-center text-red-600 font-semibold text-sm">
                      이 주제로 대본 생성 <i className="fa-solid fa-arrow-right ml-2 text-xs"></i>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Result Page */}
        {appState === AppState.RESULT && (
          <div className="max-w-4xl mx-auto space-y-6 animate-in slide-in-from-bottom duration-500">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">{selectedTopic?.potentialTitle}</h2>
                <p className="text-slate-500">당신만을 위한 새로운 유튜브 대본이 완성되었습니다.</p>
              </div>
              <div className="flex items-center space-x-2">
                <Button variant="outline" size="sm" onClick={handleCopy} leftIcon={<i className="fa-solid fa-copy"></i>}>
                  복사하기
                </Button>
                <Button variant="primary" size="sm" onClick={handleDownload} leftIcon={<i className="fa-solid fa-download"></i>}>
                  .txt 다운로드
                </Button>
              </div>
            </div>

            <Card className="p-0 overflow-hidden">
              <div className="bg-slate-800 px-4 py-2 flex items-center space-x-2">
                <div className="w-3 h-3 rounded-full bg-red-500"></div>
                <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                <span className="text-slate-400 text-xs ml-4 font-mono">대본 에디터</span>
              </div>
              <div className="p-8 bg-white min-h-[600px] prose prose-slate max-w-none">
                <pre className="whitespace-pre-wrap font-sans text-slate-800 leading-relaxed text-base">
                  {generatedScript}
                </pre>
              </div>
            </Card>

            <div className="flex justify-center pt-8">
              <Button variant="ghost" onClick={handleReset} leftIcon={<i className="fa-solid fa-arrow-left"></i>}>
                다른 대본 분석하기
              </Button>
            </div>
          </div>
        )}

        {/* Error Handling */}
        {error && (
          <div className="max-w-md mx-auto mt-10 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 flex items-start space-x-3">
            <i className="fa-solid fa-circle-exclamation mt-1"></i>
            <div>
              <p className="font-bold">오류 발생</p>
              <p className="text-sm">{error}</p>
              <button 
                className="mt-2 text-sm font-semibold underline" 
                onClick={() => setError(null)}
              >
                닫기
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Footer Branding */}
      <footer className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 py-3 text-center z-10">
        <p className="text-slate-400 text-xs font-medium">
          Gemini AI 기술 기반 • 크리에이터를 위한 도구
        </p>
      </footer>
    </div>
  );
};

export default App;
