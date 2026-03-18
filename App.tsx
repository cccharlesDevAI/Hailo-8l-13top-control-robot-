
import React, { useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { ControlPanel } from './components/ControlPanel';
import { SensorChart } from './components/SensorChart';
import { LogConsole } from './components/LogConsole';
import { GeminiAssistant } from './components/GeminiAssistant';
import { CameraFeed } from './components/CameraFeed';
import { NpuMonitor } from './components/NpuMonitor';
import { robotSocket } from './services/websocketService';
import type { SensorDataPoint, LogEntry, LogType, RobotHealth } from './types';

const App: React.FC = () => {
  const [sensorData, setSensorData] = useState<SensorDataPoint[]>([]);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [isAiEnabled, setIsAiEnabled] = useState(false);
  const [servo1, setServo1] = useState(90);
  const [servo2, setServo2] = useState(90);
  const [leftSpeed, setLeftSpeed] = useState(0);
  const [rightSpeed, setRightSpeed] = useState(0);
  const [frontSpeed, setFrontSpeed] = useState(0);
  const [areLightsOn, setAreLightsOn] = useState(false);
  const [isTracking, setIsTracking] = useState(false);
  const [robotHealth, setRobotHealth] = useState<RobotHealth | null>(null);
  
  // Changement du port par défaut vers 8080 (Ultimate script)
  const [robotIp, setRobotIp] = useState(window.location.hostname + ':8080');
  const [connectionStatus, setConnectionStatus] = useState<'connected' | 'disconnected' | 'checking'>('disconnected');

  const addLog = useCallback((message: string, type: LogType = 'INFO') => {
    const newLog: LogEntry = {
      timestamp: new Date(),
      message,
      type,
    };
    setLogs(prevLogs => [...prevLogs, newLog].slice(-100));
  }, []);

  useEffect(() => {
    const unsubStatus = robotSocket.onStatusChange(status => {
      setConnectionStatus(status === 'connected' ? 'connected' : status === 'disconnected' ? 'disconnected' : 'checking');
      if (status === 'connected') addLog('Lien WebSocket établi', 'SYSTEM');
    });

    const unsubMessage = (data: any) => {
      if (data.type === 'TELEMETRY') {
        setSensorData(prev => [...prev, data.payload].slice(-50));
      } else if (data.type === 'HEALTH') {
        setRobotHealth(data.payload);
      } else if (data.type === 'LOG') {
        addLog(data.payload.message, data.payload.type);
      }
    };

    const cleanup = robotSocket.onMessage(unsubMessage);
    robotSocket.connect(robotIp);

    return () => {
      cleanup();
      unsubStatus();
      robotSocket.disconnect();
    };
  }, [robotIp, addLog]);

  const handleCommand = async (command: string, payload?: any) => {
    const protocol = robotIp.startsWith('http') ? '' : 'http://';
    const base = `${protocol}${robotIp}`;
    
    // Mappage pour le script 'Ultimate'
    const cmdMap: Record<string, string> = {
      'FORWARD': 'AV',
      'BACKWARD': 'AR',
      'LEFT': 'GA',
      'RIGHT': 'DR',
      'STOP': 'STOP'
    };

    const mappedCmd = cmdMap[command] || command;
    
    // Envoi via fetch pour compatibilité avec robot_ultimate.py
    try {
      fetch(`${base}/control?cmd=${mappedCmd}`).catch(() => {});
    } catch (e) {}

    // Envoi via Socket si disponible pour d'autres payloads
    robotSocket.send(command, payload || {});
    
    if (command === 'SET_SPEED') {
      setLeftSpeed(payload.left);
      setRightSpeed(payload.right);
      // Moteur avant assisté auto 20%
      setFrontSpeed(Math.round(Math.max(Math.abs(payload.left), Math.abs(payload.right)) * 0.2));
    } else if (command === 'FORWARD') {
      setLeftSpeed(78); setRightSpeed(78); setFrontSpeed(15);
    } else if (command === 'BACKWARD') {
      setLeftSpeed(-78); setRightSpeed(-78); setFrontSpeed(-15);
    } else if (command === 'LEFT') {
      setLeftSpeed(-58); setRightSpeed(58); setFrontSpeed(0);
    } else if (command === 'RIGHT') {
      setLeftSpeed(58); setRightSpeed(-58); setFrontSpeed(0);
    } else if (command === 'STOP') {
      setLeftSpeed(0); setRightSpeed(0); setFrontSpeed(0);
    } else if (command === 'TOGGLE_LIGHTS') {
        setAreLightsOn(!areLightsOn);
    } else if (command === 'TOGGLE_TRACKING') {
        setIsTracking(!isTracking);
    }

    addLog(`CMD: ${command} ${isAiEnabled && command !== 'STOP' ? '(AUTO-PILOT)' : ''}`, 'COMMAND');
  };

  return (
    <div className="min-h-screen bg-gray-950 text-gray-200 font-sans p-4 flex flex-col gap-4">
      <Header 
        isAiThinking={isAiThinking} 
        robotIp={robotIp} 
        onIpChange={setRobotIp}
        connectionStatus={connectionStatus}
        isAiEnabled={isAiEnabled}
        onToggleAi={() => setIsAiEnabled(!isAiEnabled)}
      />
      <main className="flex-grow grid grid-cols-1 lg:grid-cols-4 gap-4">
        <div className="lg:col-span-3 flex flex-col gap-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2 bg-gray-900 p-1 rounded-xl shadow-2xl h-80 relative overflow-hidden border border-gray-800">
              <CameraFeed robotIp={robotIp} />
              {isAiEnabled && (
                  <div className="absolute inset-0 pointer-events-none border-2 border-purple-500/30 animate-pulse z-30">
                      <div className="absolute top-0 left-1/2 -translate-x-1/2 bg-purple-600 text-white text-[10px] px-3 py-1 rounded-b-md font-bold flex items-center gap-2">
                          <span className="w-2 h-2 bg-white rounded-full animate-ping"></span>
                          AI COPILOT ACTIVE
                      </div>
                  </div>
              )}
            </div>
            <div className="flex flex-col gap-4">
              {robotHealth ? (
                <NpuMonitor 
                   utilization={robotHealth.npu.utilization}
                   temperature={robotHealth.npu.temperature}
                   tops={robotHealth.npu.currentTops}
                   fps={robotHealth.npu.fps}
                   model={robotHealth.npu.model}
                />
              ) : (
                <div className="bg-gray-900/40 p-4 rounded-xl border border-gray-800 flex flex-col items-center justify-center text-gray-600 h-32">
                  <p className="text-xs uppercase tracking-widest font-bold">NPU Offline</p>
                </div>
              )}
              <div className="bg-gray-900 p-4 rounded-xl border border-gray-800 flex-grow h-48 relative">
                 <h2 className="text-xs font-bold text-cyan-400 uppercase tracking-widest mb-2">Flux Télémétrie</h2>
                 <SensorChart data={sensorData} />
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-gray-900 p-4 rounded-xl border border-gray-800">
              <ControlPanel
                onCommand={handleCommand}
                leftSpeed={leftSpeed}
                rightSpeed={rightSpeed}
                frontSpeed={frontSpeed}
                servo1={servo1}
                servo2={servo2}
                onServoChange={(s, v) => s === 'servo1' ? setServo1(v) : setServo2(v)}
                onHome={() => { setServo1(90); setServo2(90); handleCommand('SERVO_HOME', {p1: 90, p2: 90}); }}
                areLightsOn={areLightsOn}
                isTracking={isTracking}
                isAiEnabled={isAiEnabled}
                onToggleAi={() => setIsAiEnabled(!isAiEnabled)}
              />
            </div>
            <div className="bg-gray-900 p-4 rounded-xl border border-gray-800 flex flex-col h-72">
              <LogConsole logs={logs} />
            </div>
          </div>
        </div>
        <div className="lg:col-span-1 bg-gray-900 p-4 rounded-xl border border-gray-800 shadow-xl overflow-hidden">
          <GeminiAssistant 
            sensorData={sensorData} 
            addLog={addLog} 
            setAiThinking={setIsAiThinking} 
            isAiEnabled={isAiEnabled}
            onCommand={handleCommand}
          />
        </div>
      </main>
    </div>
  );
};

export default App;
