import React, { useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { SimulationCanvas } from './components/SimulationCanvas';
import { Controls } from './components/Controls';
import { IntensityGraph } from './components/IntensityGraph';
import { SimulationParams, SimulationMode, Hit } from './types';
import { Info } from 'lucide-react';
import { LanguageSwitcher } from './i18n/LanguageSwitcher';

const App: React.FC = () => {
  const { t } = useTranslation();

  // Initial Simulation State
  const [params, setParams] = useState<SimulationParams>({
    wavelength: 30,
    slitDistance: 80,
    slitWidth: 10,
    intensity: 80,
    isObserverActive: false,
    mode: SimulationMode.WAVE,
    isPaused: false
  });

  const [hits, setHits] = useState<Hit[]>([]);
  const [resetCount, setResetCount] = useState(0);

  const handleHit = useCallback((hit: Hit) => {
    // Only record hits in particle mode to build histogram
    if (params.mode === SimulationMode.PARTICLE) {
        setHits(prev => [...prev, hit]);
    }
  }, [params.mode]);

  const handleClear = useCallback(() => {
    setHits([]);
    setResetCount(prev => prev + 1);
  }, []);

  // Auto-clear when switching observer mode
  React.useEffect(() => {
      if (params.mode === SimulationMode.PARTICLE) {
          handleClear();
      }
  }, [params.isObserverActive, params.mode, handleClear]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 p-4 md:p-8 font-sans">
      <header className="max-w-7xl mx-auto mb-8">
        <div className="flex items-center justify-between gap-3 mb-2">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-sky-600 rounded-lg">
              <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-indigo-400">
              {t('title')}
            </h1>
          </div>
          <LanguageSwitcher />
        </div>
        <p className="text-slate-400 max-w-2xl">
          {t('subtitle')}
        </p>
      </header>

      <main className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* Left Column: Canvas & Graph (8 cols) */}
        <div className="lg:col-span-8 flex flex-col gap-6">

            {/* The Simulation Viewport */}
            <div className="flex gap-4">
                <div className="flex-1">
                    <SimulationCanvas
                        params={params}
                        registerHit={handleHit}
                        resetTrigger={resetCount}
                    />
                </div>
                {/* Side-by-side graph integration could go here, but vertical stack is safer for mobile */}
            </div>

            {/* The Results Graph */}
            <div className="flex gap-4 items-stretch">
                <div className="w-full flex gap-4">
                     <IntensityGraph hits={hits} params={params} />
                </div>
            </div>

            {/* Info Box */}
            <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6 flex gap-4 items-start">
                <Info className="w-6 h-6 text-sky-500 shrink-0 mt-1" />
                <div>
                    <h4 className="font-bold text-sky-400 mb-1">{t('header.whatIsHappening')}</h4>
                    <p className="text-sm text-slate-400 leading-relaxed">
                        {params.mode === SimulationMode.WAVE ? (
                            t('infoBox.waveMode')
                        ) : (
                            params.isObserverActive ? (
                                t('infoBox.particleModeObserved')
                            ) : (
                                t('infoBox.particleModeUnobserved')
                            )
                        )}
                    </p>
                </div>
            </div>
        </div>

        {/* Right Column: Controls (4 cols) */}
        <div className="lg:col-span-4">
          <Controls
            params={params}
            setParams={setParams}
            onClear={handleClear}
            hits={hits}
          />
        </div>

      </main>
    </div>
  );
};

export default App;