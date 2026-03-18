
import React, { useRef, useEffect } from 'react';
import type { LogEntry, LogType } from '../types';

interface LogConsoleProps {
  logs: LogEntry[];
}

const getLogColor = (type: LogType) => {
  switch (type) {
    case 'ERROR': return 'text-red-400';
    case 'WARNING': return 'text-yellow-400';
    case 'COMMAND': return 'text-cyan-400';
    case 'SYSTEM': return 'text-purple-400';
    case 'AI': return 'text-green-400';
    case 'INFO':
    default:
      return 'text-gray-400';
  }
};

export const LogConsole: React.FC<LogConsoleProps> = ({ logs }) => {
  const endOfLogsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endOfLogsRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  return (
    <div className="bg-gray-900 rounded-md p-3 h-full overflow-y-auto font-mono text-sm flex flex-col">
      <div className="flex-grow">
        {logs.map((log, index) => (
          <div key={index} className="flex gap-2">
            <span className="text-gray-500">{log.timestamp.toLocaleTimeString()}</span>
            <span className={`${getLogColor(log.type)}`}>[{log.type}]</span>
            <span className="text-gray-300 flex-1 whitespace-pre-wrap break-words">{log.message}</span>
          </div>
        ))}
      </div>
      <div ref={endOfLogsRef} />
    </div>
  );
};
