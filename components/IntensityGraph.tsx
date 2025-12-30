import React, { useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { SimulationParams, IntensityDataPoint, SimulationMode, Hit } from '../types';
import { CANVAS_HEIGHT } from '../constants';

interface IntensityGraphProps {
  hits: Hit[]; 
  params: SimulationParams;
}

export const IntensityGraph: React.FC<IntensityGraphProps> = ({ hits, params }) => {
  
  const data = useMemo(() => {
    // We divide the screen height into bins
    const bins = 50;
    const binSize = CANVAS_HEIGHT / bins;
    const histogram = new Array(bins).fill(0);
    
    // Process accumulated hits
    hits.forEach(hit => {
        const binIndex = Math.floor(hit.y / binSize);
        if (binIndex >= 0 && binIndex < bins) {
            histogram[binIndex]++;
        }
    });

    // Create data for Recharts
    // If we are in WAVE mode, we show the THEORETICAL curve
    // If we are in PARTICLE mode, we show the HISTOGRAM
    
    const chartData: IntensityDataPoint[] = [];
    
    for (let i = 0; i < bins; i++) {
        const yPos = (i * binSize) + (binSize / 2); // Center of bin
        const yRel = yPos - (CANVAS_HEIGHT / 2);
        
        let intensityVal = 0;

        if (params.mode === SimulationMode.WAVE) {
             // Theoretical Wave Intensity
             const L = 550; // Distance approx
             const d = params.slitDistance;
             const lam = params.wavelength * 5; 
             
             // Interference term
             const theta = (Math.PI * d * yRel) / (lam * L);
             const interference = Math.cos(theta) * Math.cos(theta);
             
             // Diffraction envelope (simulated single slit width effect)
             // sinc(beta)^2 where beta = pi * a * y / (lam * L)
             const a = params.slitWidth * 2; 
             let diffraction = 1;
             if (yRel !== 0) {
                 const beta = (Math.PI * a * yRel) / (lam * L);
                 diffraction = Math.pow(Math.sin(beta) / beta, 2);
             }
             
             intensityVal = interference * diffraction * 100;
        } else {
            // Particle Histogram
            intensityVal = histogram[i];
        }

        chartData.push({
            position: yPos,
            intensity: intensityVal
        });
    }

    return chartData;
  }, [hits, params]);

  return (
    <div className="h-[400px] w-full bg-slate-800 rounded-xl border border-slate-700 p-4 shadow-lg flex flex-col">
      <h3 className="text-sm font-bold text-slate-300 mb-2 uppercase tracking-wide">
        {params.mode === SimulationMode.WAVE ? 'Theoretical Intensity Distribution' : 'Particle Detection Count'}
      </h3>
      <div className="flex-1 w-full min-h-0">
        <ResponsiveContainer width="100%" height="100%">
            <AreaChart
            layout="vertical"
            data={data}
            margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
            >
            <XAxis type="number" hide />
            <YAxis 
                dataKey="position" 
                type="number" 
                domain={[0, CANVAS_HEIGHT]} 
                reversed 
                hide 
            />
            <Tooltip 
                contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f1f5f9' }}
                itemStyle={{ color: '#38bdf8' }}
                formatter={(value: number) => [value.toFixed(1), 'Intensity']}
                labelFormatter={() => ''}
            />
            <Area 
                type="monotone" 
                dataKey="intensity" 
                stroke="#38bdf8" 
                fill="url(#colorIntensity)" 
                animationDuration={300}
            />
            <defs>
                <linearGradient id="colorIntensity" x1="0" y1="0" x2="1" y2="0">
                <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.1}/>
                <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.6}/>
                </linearGradient>
            </defs>
            <ReferenceLine y={CANVAS_HEIGHT/2} stroke="#475569" strokeDasharray="3 3" />
            </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};