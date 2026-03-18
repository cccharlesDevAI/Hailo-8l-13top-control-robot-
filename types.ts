
export interface SensorDataPoint {
  time: string;
  leftWheel: number;
  rightWheel: number;
  frontWheel: number;
  distance: number;
}

export type LogType = 'INFO' | 'WARNING' | 'ERROR' | 'COMMAND' | 'SYSTEM' | 'AI' | 'NPU';

export interface LogEntry {
  timestamp: Date;
  message: string;
  type: LogType;
}

export interface ChatMessage {
  sender: 'user' | 'gemini';
  text: string;
  isMarkdown?: boolean;
}

export interface RobotHealth {
  battery: {
    voltage: number;
    percentage: number;
  };
  motors: {
    leftTemp: number;
    rightTemp: number;
    frontTemp: number;
  };
  connectivity: {
    signalStrength: number;
    latency: number;
  };
  npu: {
    utilization: number;
    temperature: number;
    currentTops: number;
    fps: number;
    model: string;
  };
}
