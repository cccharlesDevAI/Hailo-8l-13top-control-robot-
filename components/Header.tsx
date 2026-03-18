
import React from 'react';
import { RobotIcon, SignalIcon, SparklesIcon } from '../constants';

interface HeaderProps {
    isAiThinking: boolean;
    robotIp?: string;
    onIpChange?: (ip: string) => void;
    connectionStatus?: 'connected' | 'disconnected' | 'checking';
    isAiEnabled?: boolean;
    onToggleAi?: () => void;
}

const StatusIndicator: React.FC<{ icon: React.ReactNode; label: string; value: string; color: string; }> = ({ icon, label, value, color }) => (
    <div className="flex items-center gap-2">
        {icon}
        <span className="hidden md:inline text-gray-500 text-[10px] uppercase font-bold tracking-tighter">{label}:</span>
        <span className={`${color} font-bold text-xs`}>{value}</span>
    </div>
);

export const Header: React.FC<HeaderProps> = ({ 
    isAiThinking, 
    robotIp, 
    onIpChange, 
    connectionStatus = 'checking',
    isAiEnabled = false,
    onToggleAi
}) => {
    
    let connValue = 'Recherche...';
    let connColor = 'text-yellow-400';
    
    if (connectionStatus === 'connected') {
        connValue = 'Socket Live';
        connColor = 'text-cyan-400';
    } else if (connectionStatus === 'disconnected') {
        connValue = 'Hors-ligne';
        connColor = 'text-red-400';
    }

    return (
        <header className="bg-gray-800 border-b border-gray-700 p-4 rounded-lg shadow-lg flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-3 w-full md:w-auto">
                <div className="p-2 bg-gray-900 rounded-lg border border-gray-700">
                    <RobotIcon className="w-6 h-6 text-cyan-400"/>
                </div>
                <div>
                    <h1 className="text-xl font-black text-white whitespace-nowrap tracking-tight">ROBOCONTROL <span className="text-cyan-500">ULTIMATE</span></h1>
                    <p className="text-[10px] text-gray-500 font-mono">PI 5 + HAILO-8L + ARDUINO</p>
                </div>
            </div>
            
            <div className="flex flex-1 items-center justify-center w-full md:w-auto px-4 gap-4">
                 {onIpChange && (
                    <div className="flex items-center bg-gray-950 rounded-lg border border-gray-700 overflow-hidden max-w-xs transition-colors focus-within:border-cyan-500 group">
                        <span className="px-3 text-gray-500 text-[10px] font-bold bg-gray-800 h-full flex items-center select-none uppercase tracking-widest">IP</span>
                        <input 
                            type="text" 
                            value={robotIp}
                            onChange={(e) => onIpChange(e.target.value)}
                            className="bg-transparent text-white px-3 py-1.5 focus:outline-none font-mono text-sm w-32 md:w-48"
                            placeholder="192.168.1.X:8080"
                        />
                    </div>
                 )}

                 {onToggleAi && (
                    <button 
                        onClick={onToggleAi}
                        className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-black uppercase transition-all duration-300 border shadow-lg ${
                            isAiEnabled 
                            ? 'bg-purple-600 border-purple-400 text-white shadow-purple-900/50' 
                            : 'bg-gray-900 border-gray-700 text-gray-500'
                        }`}
                    >
                        <SparklesIcon className={`w-4 h-4 ${isAiEnabled ? 'animate-pulse' : ''}`} />
                        {isAiEnabled ? 'AI PILOT ACTIVE' : 'AI PILOT OFF'}
                    </button>
                 )}
            </div>

            <div className="flex items-center gap-6 flex-wrap justify-center">
                <StatusIndicator 
                    icon={<SignalIcon className={`w-4 h-4 ${connColor} ${connectionStatus === 'connected' ? 'animate-pulse' : ''}`}/>} 
                    label="Lien" 
                    value={connValue} 
                    color={connColor} 
                />
                <StatusIndicator 
                    icon={<SparklesIcon className={`w-4 h-4 ${isAiThinking ? 'text-purple-400 animate-spin' : 'text-purple-400'}`}/>} 
                    label="AI CORE" 
                    value={isAiThinking ? "THINKING" : "READY"} 
                    color={isAiThinking ? "text-purple-400" : "text-emerald-400"} 
                />
            </div>
        </header>
    );
};
