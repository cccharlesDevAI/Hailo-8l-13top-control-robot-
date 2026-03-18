
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { SparklesIcon, ChevronRightIcon, CpuIcon } from '../constants';
import type { SensorDataPoint, ChatMessage, LogType, RobotHealth } from '../types';
import { analyzeSensorData, generateRobotCode, getDetailedDiagnosis, visionDriveDecision } from '../services/geminiService';
import { fetchRobotHealth } from '../services/robotHealthService';
import { DiagnosticsDisplay } from './DiagnosticsDisplay';


interface GeminiAssistantProps {
  sensorData: SensorDataPoint[];
  addLog: (message: string, type?: LogType) => void;
  setAiThinking: (isThinking: boolean) => void;
  isAiEnabled: boolean;
  onCommand: (command: string, payload?: any) => void;
}

const QuickActionButton: React.FC<{ onClick: () => void; children: React.ReactNode; disabled?: boolean; variant?: 'default' | 'ai' }> = ({ onClick, children, disabled, variant = 'default' }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className={`
        text-left text-sm p-2 rounded-lg transition-colors w-full disabled:opacity-50 disabled:cursor-not-allowed border 
        ${variant === 'ai' 
            ? 'bg-purple-900/30 hover:bg-purple-800/50 border-purple-700/50 text-purple-200' 
            : 'bg-gray-700/50 hover:bg-gray-700/80 border-gray-600/30 text-gray-200'}
    `}
  >
    {children}
  </button>
);

const ChipBadge: React.FC<{ name: string }> = ({ name }) => (
    <span className="text-[10px] bg-cyan-900/50 text-cyan-300 border border-cyan-700/50 px-1.5 py-0.5 rounded uppercase font-bold tracking-tighter">
        {name}
    </span>
);

export const GeminiAssistant: React.FC<GeminiAssistantProps> = ({ sensorData, addLog, setAiThinking, isAiEnabled, onCommand }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isDiagnosing, setIsDiagnosing] = useState(false);
  const [robotHealth, setRobotHealth] = useState<RobotHealth | null>(null);
  const [healthAnalysis, setHealthAnalysis] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const hiddenCanvasRef = useRef<HTMLCanvasElement>(null);
  const autopilotTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setAiThinking(isLoading || isDiagnosing);
  }, [isLoading, isDiagnosing, setAiThinking]);
  
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const captureFrame = useCallback((): string | null => {
    const img = document.querySelector('img[alt="Live camera feed"]') as HTMLImageElement;
    if (!img || !img.complete || !hiddenCanvasRef.current) return null;

    const canvas = hiddenCanvasRef.current;
    canvas.width = img.naturalWidth || 640;
    canvas.height = img.naturalHeight || 480;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
    return dataUrl.split(',')[1]; // Return base64 only
  }, []);

  const handleVisionDrive = useCallback(async (isAuto = false) => {
    if (isLoading && !isAuto) return;
    
    // In auto mode, we don't set global loading to true to avoid UI blocking if it happens frequently
    if (!isAuto) setIsLoading(true);
    
    const base64 = captureFrame();
    if (!base64) {
        if (!isAuto) {
            addLog('Capture caméra échouée (Signal requis)', 'ERROR');
            setIsLoading(false);
        }
        return;
    }

    const decision = await visionDriveDecision(base64);
    
    if (decision && decision.name === 'move_robot') {
        const { direction, speed, reasoning } = decision.args;
        
        if (isAuto) {
             addLog(`Autopilot: ${direction} - ${reasoning.slice(0, 40)}...`, 'AI');
        } else {
             addLog(`AI Manual Trigger: ${direction} - ${reasoning}`, 'AI');
             setMessages(prev => [...prev, 
                {sender: 'user', text: "Vision AI Decision Request"},
                {sender: 'gemini', text: `**Decision**: ${direction} @ ${speed}%\n**Reason**: ${reasoning}`, isMarkdown: true}
            ]);
        }

        if (isAiEnabled || !isAuto) {
            onCommand(direction, { speed });
        }
    } else if (!isAuto) {
        addLog('AI failed to make a decision', 'WARNING');
    }

    if (!isAuto) setIsLoading(false);
  }, [captureFrame, isAiEnabled, isLoading, onCommand, addLog]);

  // Autopilot loop
  useEffect(() => {
    if (isAiEnabled) {
      addLog("Autopilot IA activé : Boucle de vision démarrée", "AI");
      
      const runCycle = async () => {
        await handleVisionDrive(true);
        if (isAiEnabled) {
            // Schedule next check in 2-3 seconds to give Gemini time to process and robot time to move
            autopilotTimerRef.current = setTimeout(runCycle, 2500);
        }
      };
      
      runCycle();
    } else {
      if (autopilotTimerRef.current) {
        clearTimeout(autopilotTimerRef.current);
        autopilotTimerRef.current = null;
        addLog("Autopilot IA désactivé", "SYSTEM");
        onCommand('STOP');
      }
    }

    return () => {
      if (autopilotTimerRef.current) clearTimeout(autopilotTimerRef.current);
    };
  }, [isAiEnabled, handleVisionDrive, onCommand, addLog]);

  const handleRunDiagnostics = async () => {
    setIsDiagnosing(true);
    setRobotHealth(null);
    setHealthAnalysis(null);
    addLog('Running hardware-aware diagnostics...', 'AI');
    
    try {
      const healthData = await fetchRobotHealth();
      setRobotHealth(healthData);
      
      const analysis = await getDetailedDiagnosis(healthData);
      setHealthAnalysis(analysis);

      setMessages(prev => [
          ...prev, 
          {sender: 'user', text: 'Run hardware-aware diagnostics'}, 
          {sender: 'gemini', text: "Analysis complete. I've cross-referenced current vitals with operational limits for Pi 5 and Hailo-8L.", isMarkdown: true}
      ]);
      addLog('Detailed diagnostics complete.', 'AI');
    } catch(e) {
      addLog('AI Error during diagnostics', 'ERROR');
    } finally {
      setIsDiagnosing(false);
    }
  };


  const handleSendMessage = async (type: 'analyze' | 'code' | 'sensors') => {
    if (isLoading || isDiagnosing) return;

    setIsLoading(true);
    let userText = "";

    if (type === 'analyze') {
        userText = "Analyze current wheel telemetry";
        const result = await analyzeSensorData(sensorData);
        setMessages(prev => [...prev, {sender: 'user', text: userText}, {sender: 'gemini', text: result, isMarkdown: true}]);
    } else if (type === 'code') {
        userText = "Generate movement code for PCA9685";
        const result = await generateRobotCode("Write a Python script to control 2 DC motors and 1 head tilt servo using the PCA9685 on a Pi 5.");
        setMessages(prev => [...prev, {sender: 'user', text: userText}, {sender: 'gemini', text: result, isMarkdown: true}]);
    } else if (type === 'sensors') {
        userText = "ADS7830 Input configuration";
        const result = await generateRobotCode("How do I read 8 analog inputs from the ADS7830 using smbus2 on Pi 5?");
        setMessages(prev => [...prev, {sender: 'user', text: userText}, {sender: 'gemini', text: result, isMarkdown: true}]);
    }

    setIsLoading(false);
  };

  const renderMarkdown = (text: string) => {
    const codeBlockRegex = /```(\w*)\n([\s\S]*?)```/g;
    const boldRegex = /\*\*(.*?)\*\*/g;
    const bulletRegex = /^\s*[-*]\s+(.*)/gm;
  
    let html = text.replace(boldRegex, '<strong>$1</strong>');
    html = html.replace(bulletRegex, (match, content) => `<li>${content.trim()}</li>`);
    
    if(text.match(bulletRegex)) html = `<ul>${html}</ul>`;

    const parts = [];
    let lastIndex = 0;
    let match;

    while((match = codeBlockRegex.exec(html)) !== null) {
        if(match.index > lastIndex) {
            parts.push(<div key={lastIndex} dangerouslySetInnerHTML={{ __html: html.substring(lastIndex, match.index) }} />);
        }
        parts.push(
            <pre key={match.index} className="bg-gray-950 text-cyan-100 p-3 my-2 rounded-md overflow-x-auto text-xs border border-gray-700">
                <code>{match[2]}</code>
            </pre>
        );
        lastIndex = match.index + match[0].length;
    }
    if (lastIndex < html.length) {
        parts.push(<div key={lastIndex} dangerouslySetInnerHTML={{ __html: html.substring(lastIndex) }} />);
    }

    return <div>{parts}</div>;
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex justify-between items-center mb-2">
        <h2 className="text-lg font-semibold text-cyan-400 flex items-center gap-2">
            <SparklesIcon className="w-5 h-5" />
            Expert AI
        </h2>
        <div className="flex gap-1">
            <ChipBadge name="VISION" />
            <ChipBadge name="AUTOPILOT" />
        </div>
      </div>

      <DiagnosticsDisplay healthData={robotHealth} analysis={healthAnalysis} isLoading={isDiagnosing} />

      <div className="flex-grow bg-gray-900/80 rounded-md p-3 overflow-y-auto mb-3 mt-3 border border-gray-700/50 shadow-inner">
        {messages.length === 0 && (
          <div className="text-center text-gray-500 h-full flex flex-col items-center justify-center gap-3">
            <CpuIcon className="w-12 h-12 opacity-10" />
            <p className="text-sm max-w-[200px]">I am monitoring the Hailo-8L NPU and camera streams.</p>
          </div>
        )}
        {messages.map((msg, index) => (
          <div key={index} className={`mb-4 ${msg.sender === 'user' ? 'text-right' : 'text-left'}`}>
            <div className={`inline-block p-3 rounded-xl max-w-full md:max-w-sm ${msg.sender === 'user' ? 'bg-cyan-900/60 text-cyan-50 border border-cyan-700/50' : 'bg-gray-800 text-gray-200 border border-gray-700'}`}>
                {msg.isMarkdown ? renderMarkdown(msg.text) : <p className="text-sm">{msg.text}</p>}
            </div>
          </div>
        ))}
        {isLoading && (
            <div className="text-left animate-pulse">
                 <div className="inline-block p-2 rounded-lg bg-gray-800 border border-gray-700">
                    <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce"></div>
                        <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                        <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                    </div>
                </div>
            </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="grid grid-cols-1 gap-2">
        <QuickActionButton 
            onClick={() => handleVisionDrive(false)} 
            disabled={isDiagnosing || isLoading || isAiEnabled}
            variant="ai"
        >
            🚀 {isAiEnabled ? "Autopilot Running..." : "Single Vision Drive Decision"}
        </QuickActionButton>
        <QuickActionButton onClick={() => handleSendMessage('analyze')} disabled={isDiagnosing || isLoading}>
            🔍 Analyze wheel telemetry
        </QuickActionButton>
         <QuickActionButton onClick={handleRunDiagnostics} disabled={isDiagnosing || isLoading}>
            🩺 Hardware Health Check
        </QuickActionButton>
        <QuickActionButton onClick={() => handleSendMessage('code')} disabled={isDiagnosing || isLoading}>
            💻 Generate Python (Picamera2)
        </QuickActionButton>
      </div>

      <canvas ref={hiddenCanvasRef} className="hidden" />
    </div>
  );
};
