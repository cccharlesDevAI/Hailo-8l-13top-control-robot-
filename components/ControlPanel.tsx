
import React, { useState } from 'react';
import { ArrowUpIcon, ArrowDownIcon, ArrowLeftIcon, ArrowRightIcon, SquareIcon, BellIcon, LightbulbIcon, EyeIcon, SparklesIcon } from '../constants';
import { ServoControl } from './ServoControl';

interface ServoControlProps {
    servo1: number;
    servo2: number;
    onServoChange: (servo: 'servo1' | 'servo2', value: number) => void;
    onHome: () => void;
}

interface ControlPanelProps extends ServoControlProps {
  onCommand: (command: string, payload?: any) => void;
  leftSpeed: number;
  rightSpeed: number;
  frontSpeed?: number;
  areLightsOn: boolean;
  isTracking: boolean;
  isAiEnabled: boolean;
  onToggleAi: () => void;
}


const ControlButton: React.FC<{
  onClick: () => void;
  className?: string;
  children: React.ReactNode;
  ariaLabel: string;
  active?: boolean;
}> = ({ onClick, children, className = '', ariaLabel, active }) => (
  <button
    onClick={onClick}
    aria-label={ariaLabel}
    className={`
        transition-all duration-200 font-bold p-4 rounded-lg flex items-center justify-center shadow-md focus:outline-none focus:ring-2 focus:ring-cyan-400 
        ${active ? 'bg-cyan-600 text-white ring-2 ring-cyan-400' : 'bg-gray-700 hover:bg-cyan-500 text-white'}
        ${className}
    `}
  >
    {children}
  </button>
);

const SpeedSlider: React.FC<{
  label: string;
  value: number;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  color?: string;
}> = ({ label, value, onChange, color = 'cyan' }) => {
    const thumbPosition = ((value + 100) / 200) * 100;
    const barWidth = Math.abs(value) / 2;
    const barLeft = value < 0 ? 50 - barWidth : 50;
    
    const isReverse = value < 0;
    const barColor = isReverse ? 'bg-rose-500' : `bg-${color}-500`;
    const textColor = isReverse ? 'text-rose-400' : `text-${color}-400`;

    return (
    <div className="flex flex-col space-y-2">
        <div className="flex justify-between items-center text-[10px]">
            <label className="text-gray-400 font-medium uppercase tracking-wider">{label}</label>
            <span className={`font-mono bg-gray-950 px-2 py-0.5 rounded border border-gray-800 font-bold ${textColor}`}>
                {value > 0 ? '+' : ''}{value} %
            </span>
        </div>
        
        <div className="relative w-full h-4 flex items-center select-none group">
            <div className="absolute w-full h-1.5 bg-gray-800 rounded-full">
                <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-gray-700"></div>
            </div>
            <div 
                className={`absolute h-1.5 rounded-full transition-all duration-75 ${barColor}`}
                style={{ left: `${barLeft}%`, width: `${barWidth}%` }}
            ></div>
            <div 
                className="absolute w-3 h-3 bg-white rounded-full shadow-md border border-gray-600 transform -translate-x-1/2 pointer-events-none z-10"
                style={{ left: `${thumbPosition}%` }}
            ></div>
            <input
                type="range"
                min="-100"
                max="100"
                step="1"
                value={value}
                onChange={onChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
                aria-label={label}
            />
        </div>
    </div>
    );
};

const TabButton: React.FC<{ active: boolean; onClick: () => void; children: React.ReactNode }> = ({ active, onClick, children }) => (
    <button
        onClick={onClick}
        className={`px-4 py-2 text-xs font-bold uppercase tracking-widest rounded-t-lg transition-colors focus:outline-none -mb-px border-b-2 ${
            active
                ? 'border-cyan-400 text-cyan-400 bg-gray-800/50'
                : 'border-transparent text-gray-500 hover:text-white'
        }`}
    >
        {children}
    </button>
);


export const ControlPanel: React.FC<ControlPanelProps> = ({ 
    onCommand, 
    leftSpeed, 
    rightSpeed,
    frontSpeed = 0,
    servo1,
    servo2,
    onServoChange,
    onHome,
    areLightsOn,
    isTracking,
    isAiEnabled,
    onToggleAi
}) => {
    const [activeTab, setActiveTab] = useState<'movement' | 'servo' | 'actions'>('movement');

  return (
    <div className="flex flex-col h-full">
        <div className="flex border-b border-gray-800 overflow-x-auto">
            <TabButton active={activeTab === 'movement'} onClick={() => setActiveTab('movement')}>Drive</TabButton>
            <TabButton active={activeTab === 'servo'} onClick={() => setActiveTab('servo')}>Pan/Tilt</TabButton>
            <TabButton active={activeTab === 'actions'} onClick={() => setActiveTab('actions')}>Aux</TabButton>
        </div>
        <div className="pt-4 flex-grow">
            {activeTab === 'movement' && (
                <div className="flex flex-col gap-4">
                    <div className="flex justify-between items-center mb-2 px-1">
                        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Manual Overide</span>
                        <button 
                            onClick={onToggleAi}
                            className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase transition-all duration-300 border ${
                                isAiEnabled 
                                ? 'bg-purple-900/40 border-purple-400 text-purple-400 shadow-[0_0_10px_rgba(168,85,247,0.3)]' 
                                : 'bg-gray-800 border-gray-700 text-gray-500'
                            }`}
                        >
                            <SparklesIcon className={`w-3 h-3 ${isAiEnabled ? 'animate-pulse' : ''}`} />
                            AI Autopilot: {isAiEnabled ? 'ON' : 'OFF'}
                        </button>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-2">
                        <div className="col-start-2">
                          <ControlButton onClick={() => onCommand('FORWARD')} ariaLabel="Forward"><ArrowUpIcon className="w-6 h-6"/></ControlButton>
                        </div>
                        <ControlButton onClick={() => onCommand('LEFT')} ariaLabel="Left"><ArrowLeftIcon className="w-6 h-6"/></ControlButton>
                        <ControlButton onClick={() => onCommand('STOP')} ariaLabel="Stop" className="bg-rose-900/40 hover:bg-rose-600"><SquareIcon className="w-6 h-6"/></ControlButton>
                        <ControlButton onClick={() => onCommand('RIGHT')} ariaLabel="Right"><ArrowRightIcon className="w-6 h-6"/></ControlButton>
                        <div className="col-start-2">
                          <ControlButton onClick={() => onCommand('BACKWARD')} ariaLabel="Backward"><ArrowDownIcon className="w-6 h-6"/></ControlButton>
                        </div>
                    </div>
                    
                    <div className="space-y-3 pt-4 border-t border-gray-800">
                        <div className="grid grid-cols-2 gap-4">
                            <SpeedSlider label="L-Rear" value={leftSpeed} onChange={(e) => onCommand('SET_SPEED', { left: parseInt(e.target.value, 10), right: rightSpeed })} />
                            <SpeedSlider label="R-Rear" value={rightSpeed} onChange={(e) => onCommand('SET_SPEED', { left: leftSpeed, right: parseInt(e.target.value, 10) })} />
                        </div>
                        <div className="bg-emerald-950/20 p-2 rounded border border-emerald-900/30">
                            <SpeedSlider label="Front Assist (Auto 20%)" value={frontSpeed} onChange={() => {}} color="emerald" />
                        </div>
                    </div>
                </div>
            )}
            {activeTab === 'servo' && (
                <ServoControl servo1={servo1} servo2={servo2} onServoChange={onServoChange} onHome={onHome} />
            )}
            {activeTab === 'actions' && (
                <div className="grid grid-cols-2 gap-4">
                    <ControlButton onClick={() => onCommand('TOGGLE_LIGHTS')} ariaLabel="Lights" active={areLightsOn} className="flex flex-col gap-1 h-20">
                        <LightbulbIcon className="w-6 h-6" /><span className="text-[10px]">Lights</span>
                    </ControlButton>
                    <ControlButton onClick={() => onCommand('BUZZER')} ariaLabel="Buzzer" className="flex flex-col gap-1 h-20"><BellIcon className="w-6 h-6" /><span className="text-[10px]">Horn</span></ControlButton>
                    <ControlButton onClick={() => onCommand('TOGGLE_TRACKING')} ariaLabel="Tracking" active={isTracking} className="flex flex-col gap-1 h-20">
                        <EyeIcon className="w-6 h-6" /><span className="text-[10px]">NPU Tracking</span>
                    </ControlButton>
                    <ControlButton 
                        onClick={onToggleAi} 
                        ariaLabel="AI Control" 
                        active={isAiEnabled} 
                        className={`flex flex-col gap-1 h-20 border-2 ${isAiEnabled ? 'border-purple-500 bg-purple-900/40 shadow-[0_0_15px_rgba(168,85,247,0.4)]' : 'border-transparent'}`}
                    >
                        <SparklesIcon className={`w-6 h-6 ${isAiEnabled ? 'text-purple-400 animate-pulse' : ''}`} />
                        <span className="text-[10px]">Autopilot</span>
                    </ControlButton>
                </div>
            )}
        </div>
    </div>
  );
};
