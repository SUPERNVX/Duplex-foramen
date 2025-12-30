import React, { useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { SimulationMode, SimulationParams, Hit } from '../types';
import { Settings2, Eye, EyeOff, Waves, CircleDot, Pause, Play } from 'lucide-react';
import { CANVAS_HEIGHT } from '../constants';

interface ControlsProps {
  params: SimulationParams;
  setParams: React.Dispatch<React.SetStateAction<SimulationParams>>;
  onClear: () => void;
  hits: Hit[];
}

export const Controls: React.FC<ControlsProps> = ({ params, setParams, onClear, hits }) => {
  const { t } = useTranslation();
  
  // Color configuration
  const hitColor = (params.mode === SimulationMode.PARTICLE && params.isObserverActive) 
    ? '#f43f5e' // Rose 500
    : '#38bdf8'; // Sky 400

  const shadowColor = (params.mode === SimulationMode.PARTICLE && params.isObserverActive)
    ? '0 0 5px #be123c' // Rose 700
    : '0 0 5px #0284c7'; // Sky 600

  const handleChange = (key: keyof SimulationParams, value: number | boolean | SimulationMode) => {
    setParams(prev => ({ ...prev, [key]: value }));
    if (key !== 'intensity') {
        // We might want to clear hits if physics change drastically
    }
  };

  return (
    <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 space-y-6 h-full shadow-lg flex flex-col">
      <div className="flex items-center gap-2 border-b border-slate-700 pb-4">
        <Settings2 className="w-5 h-5 text-sky-400" />
        <h2 className="text-xl font-bold text-slate-100">{t('controls.labControls')}</h2>
      </div>

      {/* Mode Selection */}
      <div className="space-y-3">
        <label className="text-sm font-medium text-slate-400 uppercase tracking-wider">{t('controls.simulationMode')}</label>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => handleChange('mode', SimulationMode.WAVE)}
            className={`flex items-center justify-center gap-2 p-3 rounded-lg transition-all ${
              params.mode === SimulationMode.WAVE
                ? 'bg-sky-600 text-white shadow-lg shadow-sky-900/50'
                : 'bg-slate-700 text-slate-400 hover:bg-slate-600'
            }`}
          >
            <Waves className="w-4 h-4" />
            <span>{t('controls.wave')}</span>
          </button>
          <button
            onClick={() => handleChange('mode', SimulationMode.PARTICLE)}
            className={`flex items-center justify-center gap-2 p-3 rounded-lg transition-all ${
              params.mode === SimulationMode.PARTICLE
                ? 'bg-sky-600 text-white shadow-lg shadow-sky-900/50'
                : 'bg-slate-700 text-slate-400 hover:bg-slate-600'
            }`}
          >
            <CircleDot className="w-4 h-4" />
            <span>{t('controls.particle')}</span>
          </button>
        </div>
      </div>

      {/* Observer Effect (Only for Particle) */}
      <div className={`space-y-3 transition-opacity duration-300 ${params.mode === SimulationMode.PARTICLE ? 'opacity-100' : 'opacity-40 pointer-events-none'}`}>
        <label className="text-sm font-medium text-slate-400 uppercase tracking-wider">{t('controls.observer')}</label>
        <button
          onClick={() => handleChange('isObserverActive', !params.isObserverActive)}
          className={`w-full flex items-center justify-between p-3 rounded-lg border transition-all ${
            params.isObserverActive
              ? 'bg-rose-900/30 border-rose-500/50 text-rose-300'
              : 'bg-slate-700/50 border-slate-600 text-slate-400 hover:bg-slate-700'
          }`}
        >
          <span className="flex items-center gap-2">
            {params.isObserverActive ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            {params.isObserverActive ? t('controls.detectorOn') : t('controls.detectorOff')}
          </span>
          <div className={`w-3 h-3 rounded-full ${params.isObserverActive ? 'bg-rose-500 animate-pulse' : 'bg-slate-600'}`} />
        </button>
        <p className="text-xs text-slate-500 leading-tight">
          {t('controls.detectorDescription')}
        </p>
      </div>

      {/* Sliders and Reset Button Group */}
      <div className="space-y-6 pt-4">
        <div className="space-y-2">
            <div className="flex justify-between text-sm">
                <span className="text-slate-300">{t('controls.slitDistance')}</span>
                <span className="font-mono text-sky-400">{params.slitDistance}px</span>
            </div>
            <input
                type="range" min="40" max="180" step="10"
                value={params.slitDistance}
                onChange={(e) => handleChange('slitDistance', parseInt(e.target.value))}
                className="w-full accent-sky-500 h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer"
            />
        </div>

        <div className="space-y-2">
            <div className="flex justify-between text-sm">
                <span className="text-slate-300">{t('controls.wavelength')}</span>
                <span className="font-mono text-sky-400">{params.wavelength} units</span>
            </div>
            <input
                type="range" min="10" max="60" step="5"
                value={params.wavelength}
                onChange={(e) => handleChange('wavelength', parseInt(e.target.value))}
                className="w-full accent-sky-500 h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer"
            />
        </div>

        <div className="space-y-2">
            <div className="flex justify-between text-sm">
                <span className="text-slate-300">{t('controls.simulationSpeed')}</span>
                <span className="font-mono text-sky-400">{params.intensity}%</span>
            </div>
            <input
                type="range" min="10" max="100" step="10"
                value={params.intensity}
                onChange={(e) => handleChange('intensity', parseInt(e.target.value))}
                className="w-full accent-sky-500 h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer"
            />
        </div>

        <div className="flex gap-2 mt-2">
            <button
                onClick={() => handleChange('isPaused', !params.isPaused)}
                className={`flex-1 py-2 rounded-lg transition-colors font-medium text-sm shadow-md flex items-center justify-center gap-2 ${
                    params.isPaused 
                    ? 'bg-amber-600 hover:bg-amber-500 text-white' 
                    : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                }`}
            >
                {params.isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                {params.isPaused ? t('controls.resume') : t('controls.pause')}
            </button>
            
            <button
                onClick={onClear}
                className="flex-1 py-2 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-lg transition-colors font-medium text-sm shadow-md"
            >
                {t('controls.resetScreenData')}
            </button>
        </div>
      </div>

      {/* Visual Pattern / Detector Hits */}
      <div className="pt-4 border-t border-slate-700 flex flex-col flex-1 items-center justify-center min-h-[250px]">
        <div className="w-full flex justify-between items-center mb-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
               {params.mode === SimulationMode.WAVE ? 'Theoretical Pattern' : 'Detector Hits'}
            </label>
            <span className={`text-[10px] font-mono ${params.mode === SimulationMode.PARTICLE && params.isObserverActive ? 'text-rose-400' : 'text-sky-400'}`}>
                {params.mode === SimulationMode.PARTICLE && params.isObserverActive ? t('controls.particleClumps') : t('controls.interferenceWave')}
            </span>
        </div>

        <div className="relative flex-1 w-full bg-slate-900 rounded-lg border border-slate-700 shadow-inner overflow-hidden">
            
            {/* Grid */}
            <div className="absolute inset-0 opacity-20 pointer-events-none" 
                 style={{ 
                     backgroundImage: 'linear-gradient(#334155 1px, transparent 1px), linear-gradient(90deg, #334155 1px, transparent 1px)',
                     backgroundSize: '10px 10px'
                 }} 
            />
            
            {/* Center line */}
            <div className="absolute top-[50%] left-0 right-0 h-px bg-slate-600/30 border-t border-dashed border-slate-500/50" />

            {/* WAVE MODE: Theoretical Pattern Visualization (CSS Gradient approximated) */}
            {params.mode === SimulationMode.WAVE && (
                <div className="absolute inset-0 opacity-50">
                    {/* We can approximate the interference pattern with a repeating linear gradient or just leave it empty with a message */}
                     <div className="w-full h-full flex flex-col items-center justify-center gap-1 opacity-40">
                         {Array.from({length: 11}).map((_, i) => (
                             <div key={i} 
                                className="w-full h-2 bg-sky-400 blur-sm" 
                                style={{ 
                                    opacity: Math.max(0, Math.cos((i-5)*0.5)**2),
                                    marginBottom: '15px' 
                                }}
                             />
                         ))}
                     </div>
                </div>
            )}

            {/* PARTICLE MODE: Hits */}
            {params.mode === SimulationMode.PARTICLE && hits.map((hit) => {
                const topPercent = (hit.y / CANVAS_HEIGHT) * 100;
                return (
                    <div
                        key={hit.id}
                        className="absolute w-1 h-1 rounded-full animate-fadeIn"
                        style={{
                            left: `${hit.x}%`,
                            top: `${topPercent}%`,
                            backgroundColor: hitColor,
                            boxShadow: shadowColor,
                            opacity: 0.9
                        }}
                    />
                );
            })}
        </div>
        
        <style>{`
            @keyframes fadeIn {
                from { opacity: 0; transform: scale(0); }
                to { opacity: 0.9; transform: scale(1); }
            }
            .animate-fadeIn {
                animation: fadeIn 0.2s ease-out forwards;
            }
        `}</style>
      </div>
    </div>
  );
};