
import React from 'react';
import { CpuIcon } from '../constants';

interface NpuMonitorProps {
  utilization: number;
  temperature: number;
  tops: number;
  fps: number;
  model: string;
}

export const NpuMonitor: React.FC<NpuMonitorProps> = ({ utilization, temperature, tops, fps, model }) => {
  const getTempColor = (t: number) => {
    if (t < 55) return 'bg-emerald-500';
    if (t < 70) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  return (
    <div className="bg-gray-900/60 border border-emerald-900/30 rounded-lg p-3 space-y-3">
      <div className="flex justify-between items-center">
        <h3 className="text-xs font-bold text-emerald-400 uppercase tracking-widest flex items-center gap-2">
          <CpuIcon className="w-4 h-4" /> Hailo-8L NPU (13 TOPS)
        </h3>
        <span className="text-[10px] text-emerald-600 font-mono">{model}</span>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1">
          <div className="flex justify-between text-[10px] text-gray-400">
            <span>Utilization</span>
            <span className="text-emerald-400 font-bold">{utilization.toFixed(0)}%</span>
          </div>
          <div className="h-1.5 w-full bg-gray-800 rounded-full overflow-hidden">
            <div 
              className="h-full bg-emerald-500 transition-all duration-500" 
              style={{ width: `${utilization}%` }}
            />
          </div>
        </div>
        <div className="space-y-1">
          <div className="flex justify-between text-[10px] text-gray-400">
            <span>Temp</span>
            <span className="text-emerald-400 font-bold">{temperature.toFixed(0)}°C</span>
          </div>
          <div className="h-1.5 w-full bg-gray-800 rounded-full overflow-hidden">
            <div 
              className={`h-full ${getTempColor(temperature)} transition-all duration-500`} 
              style={{ width: `${(temperature / 100) * 100}%` }}
            />
          </div>
        </div>
      </div>

      <div className="flex justify-around pt-1 border-t border-emerald-900/20">
        <div className="text-center">
          <p className="text-[10px] text-gray-500 uppercase">Power</p>
          <p className="text-sm font-bold text-white">{tops} <span className="text-[10px] text-emerald-500">TOPS</span></p>
        </div>
        <div className="text-center border-l border-emerald-900/20 pl-4">
          <p className="text-[10px] text-gray-500 uppercase">Inference</p>
          <p className="text-sm font-bold text-white">{fps.toFixed(0)} <span className="text-[10px] text-emerald-500">FPS</span></p>
        </div>
      </div>
    </div>
  );
};
