
import React from 'react';
import type { RobotHealth } from '../types';

interface DiagnosticsDisplayProps {
  healthData: RobotHealth | null;
  analysis: string | null;
  isLoading: boolean;
}

const HealthMetric: React.FC<{ label: string; value: string; colorClass?: string }> = ({ label, value, colorClass = 'text-cyan-400' }) => (
    <div className="flex justify-between items-center bg-gray-950 p-2 rounded-md border border-gray-800">
        <span className="text-gray-500 text-[10px] uppercase font-bold">{label}</span>
        <span className={`font-mono text-xs ${colorClass}`}>{value}</span>
    </div>
);

export const DiagnosticsDisplay: React.FC<DiagnosticsDisplayProps> = ({ healthData, analysis, isLoading }) => {
  if (isLoading) return <div className="bg-gray-800/50 rounded-lg p-4 text-center text-emerald-400 animate-pulse">Scanning Hardware Bus...</div>;
  if (!healthData && !analysis) return <div className="bg-gray-800/50 rounded-lg p-3 text-center text-gray-500 text-xs">Awaiting diagnostic command.</div>;

  return (
    <div className="bg-gray-800/30 rounded-lg p-3 space-y-3 border border-gray-800">
        {healthData && (
             <div className="grid grid-cols-2 gap-2">
                <HealthMetric label="Batt" value={`${healthData.battery.percentage}%`} colorClass={healthData.battery.percentage < 30 ? 'text-red-400' : 'text-emerald-400'} />
                <HealthMetric label="NPU Utilization" value={`${healthData.npu.utilization.toFixed(0)}%`} />
                <HealthMetric label="NPU Temp" value={`${healthData.npu.temperature.toFixed(0)}°C`} colorClass={healthData.npu.temperature > 70 ? 'text-orange-400' : 'text-emerald-400'} />
                <HealthMetric label="Performance" value={`${healthData.npu.currentTops} TOPS`} />
             </div>
        )}
        {analysis && (
            <div className="pt-2 border-t border-emerald-900/20">
                <p className="text-[10px] font-bold text-emerald-400 mb-1 uppercase tracking-tighter">AI Core Analysis</p>
                <div className="text-[11px] text-gray-400 leading-relaxed italic" dangerouslySetInnerHTML={{ __html: analysis.replace(/\*\*(.*?)\*\*/g, '<b>$1</b>') }} />
            </div>
        )}
    </div>
  );
};
