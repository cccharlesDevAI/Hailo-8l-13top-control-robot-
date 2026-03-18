
import type { RobotHealth } from '../types';

const getRandomNumber = (min: number, max: number, decimals: number = 0) => {
  return parseFloat((Math.random() * (max - min) + min).toFixed(decimals));
};

export const fetchRobotHealth = (): Promise<RobotHealth> => {
  return new Promise(resolve => {
    setTimeout(() => {
      const healthData: RobotHealth = {
        battery: {
          voltage: getRandomNumber(10.5, 12.6, 2),
          percentage: getRandomNumber(20, 100),
        },
        // Fix: Added missing frontTemp property as required by the RobotHealth interface
        motors: {
          leftTemp: getRandomNumber(35, 65),
          rightTemp: getRandomNumber(35, 65),
          frontTemp: getRandomNumber(35, 65),
        },
        connectivity: {
          signalStrength: getRandomNumber(70, 100),
          latency: getRandomNumber(20, 80),
        },
        npu: {
          utilization: getRandomNumber(10, 85),
          temperature: getRandomNumber(40, 75),
          currentTops: getRandomNumber(0.5, 13, 1),
          fps: getRandomNumber(30, 120),
          model: "YOLOv8s-Hailo8L"
        }
      };
      resolve(healthData);
    }, 1000); // Simulate network delay
  });
};
