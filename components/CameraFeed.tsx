
import React, { useState, useEffect, useRef } from 'react';
import { VideoIcon, VideoOffIcon } from '../constants';

interface CameraFeedProps {
    robotIp?: string;
}

export const CameraFeed: React.FC<CameraFeedProps> = ({ robotIp = 'localhost:5000' }) => {
  const [isStreaming, setIsStreaming] = useState(true);
  const [error, setError] = useState(false);
  // Use a ref for timestamp to prevent re-renders, but trigger updates via key or src
  const [timestamp, setTimestamp] = useState(Date.now());
  const retryTimeoutRef = useRef<ReturnType<typeof setTimeout>>(null);

  const protocol = robotIp.startsWith('http') ? '' : 'http://';
  const feedUrl = `${protocol}${robotIp}/video_feed`;

  // Auto-retry logic
  useEffect(() => {
    if (error && isStreaming) {
        // Try to reconnect every 3 seconds if there is an error
        retryTimeoutRef.current = setTimeout(() => {
            console.log("Retrying camera connection...");
            setError(false);
            setTimestamp(Date.now());
        }, 3000);
    }

    return () => {
        if (retryTimeoutRef.current) clearTimeout(retryTimeoutRef.current);
    };
  }, [error, isStreaming]);

  const handleToggleStream = () => {
    if (isStreaming) {
        setIsStreaming(false);
    } else {
        setIsStreaming(true);
        setError(false);
        setTimestamp(Date.now());
    }
  };

  return (
    <div className="w-full h-full bg-black rounded-lg overflow-hidden flex items-center justify-center relative group select-none">
      {isStreaming && !error ? (
        <>
          <img 
            key={timestamp} // Force re-mount on retry
            src={`${feedUrl}?t=${timestamp}`} 
            alt="Live camera feed"
            onError={() => setError(true)}
            className="object-cover w-full h-full" 
          />
          {/* Status Overlays */}
          <div className="absolute top-2 left-3 bg-black/50 px-2 py-1 rounded-md flex items-center gap-2 backdrop-blur-sm z-10">
            <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(239,68,68,0.6)]"></div>
            <span className="text-white font-mono text-sm tracking-wide">LIVE</span>
          </div>
        </>
      ) : (
        <div className="flex flex-col items-center gap-3 text-gray-500">
            <VideoOffIcon className="w-16 h-16 opacity-30" />
            <div className="text-center">
                <p className="font-mono font-bold tracking-widest text-red-400">NO SIGNAL</p>
                <p className="text-xs opacity-70">
                    {error ? `Connection failed to ${robotIp}` : 'Stream Paused'}
                </p>
                {error && <p className="text-[10px] mt-2 animate-pulse">Retrying...</p>}
            </div>
        </div>
      )}
      
      {/* Control Bar */}
      <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/90 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex justify-between items-end z-20">
        <div className="text-xs font-mono text-gray-400">
             SOURCE: <span className="text-cyan-400">{robotIp}</span>
        </div>
        <button 
            onClick={handleToggleStream}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-bold uppercase tracking-wider transition-colors shadow-lg ${
                isStreaming 
                ? 'bg-red-500/80 hover:bg-red-600 text-white' 
                : 'bg-green-500/80 hover:bg-green-600 text-white'
            }`}
        >
            {isStreaming ? (
                <>
                    <VideoOffIcon className="w-4 h-4" /> Stop
                </>
            ) : (
                <>
                    <VideoIcon className="w-4 h-4" /> Start
                </>
            )}
        </button>
      </div>
    </div>
  );
};
