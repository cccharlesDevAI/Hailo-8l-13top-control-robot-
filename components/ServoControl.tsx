import React from 'react';

interface ServoControlProps {
  servo1: number;
  servo2: number;
  onServoChange: (servo: 'servo1' | 'servo2', value: number) => void;
  onHome: () => void;
}

const Slider: React.FC<{
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}> = ({ label, value, min, max, onChange }) => (
  <div className="flex flex-col space-y-2">
    <div className="flex justify-between items-center">
      <label className="text-gray-400 text-sm">{label}</label>
      <span className="text-cyan-400 font-mono bg-gray-900 px-2 py-1 rounded text-sm">{value.toString().padStart(3, ' ')}</span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      value={value}
      onChange={onChange}
      className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
      aria-label={label}
    />
  </div>
);

export const ServoControl: React.FC<ServoControlProps> = ({ servo1, servo2, onServoChange, onHome }) => {
  return (
    <div className="flex flex-col justify-center h-full space-y-4">
      <Slider
        label="Camera Pan (Servo 1)"
        value={servo1}
        min={0}
        max={180}
        onChange={(e) => onServoChange('servo1', parseInt(e.target.value, 10))}
      />
      <Slider
        label="Camera Tilt (Servo 2)"
        value={servo2}
        min={80}
        max={180}
        onChange={(e) => onServoChange('servo2', parseInt(e.target.value, 10))}
      />
      <button 
        onClick={onHome}
        className="bg-gray-700 hover:bg-cyan-500 transition-colors duration-200 text-white font-bold py-2 px-4 rounded-lg shadow-md focus:outline-none focus:ring-2 focus:ring-cyan-400 mt-2"
      >
        Home Position
      </button>
    </div>
  );
};
