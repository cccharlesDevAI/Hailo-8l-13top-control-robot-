
import { GoogleGenAI, Type } from "@google/genai";
import type { SensorDataPoint, RobotHealth } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

const HARDWARE_CONTEXT = `
Expert Robotique Raspberry Pi 5 + Hailo-8L (13 TOPS).
Architecture 'Ultimate' :
- Caméra : Picamera2 (Pi 5 Native).
- Commande : Via Serial USB vers Arduino (115200 bauds).
- Roues : 2 roues motrices arrière + 1 roue de support avant (assistance 20% auto par le script Python).

Missions Autopilote :
- Naviguer sans heurter d'obstacles.
- Analyser les images pour identifier les zones libres.
- STOP si danger immédiat.
`;

const moveRobotTool = {
  name: 'move_robot',
  parameters: {
    type: Type.OBJECT,
    description: 'Envoie une commande de mouvement au robot basé sur l\'analyse visuelle.',
    properties: {
      direction: {
        type: Type.STRING,
        enum: ['FORWARD', 'BACKWARD', 'LEFT', 'RIGHT', 'STOP'],
        description: 'Direction du mouvement.',
      },
      speed: {
        type: Type.NUMBER,
        description: 'Vitesse recommandée (0-100).',
      },
      reasoning: {
        type: Type.STRING,
        description: 'Explication du choix tactique.',
      }
    },
    required: ['direction', 'speed', 'reasoning'],
  },
};

export const analyzeSensorData = async (data: SensorDataPoint[]): Promise<string> => {
    const prompt = `Analyse télémétrie : ${JSON.stringify(data.slice(-10))}. Vérifie l'équilibre des moteurs.`;
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-pro-preview',
            contents: prompt,
            config: {
                systemInstruction: HARDWARE_CONTEXT,
                temperature: 0.2,
            }
        });
        return response.text ?? "Analyse indisponible.";
    } catch (error) {
        return "Erreur analyse.";
    }
};

export const visionDriveDecision = async (base64Image: string): Promise<any> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-pro-preview',
            contents: {
                parts: [
                    { inlineData: { data: base64Image, mimeType: 'image/jpeg' } },
                    { text: "Tu es le système de navigation visuelle. Analyse l'image et décide de la prochaine manoeuvre sécurisée. Appelle 'move_robot'." }
                ]
            },
            config: {
                systemInstruction: HARDWARE_CONTEXT,
                tools: [{ functionDeclarations: [moveRobotTool] }],
            }
        });

        return response.functionCalls?.[0];
    } catch (error) {
        console.error("AI Vision Decision Error:", error);
        return null;
    }
};

export const generateRobotCode = async (request: string): Promise<string> => {
    const prompt = `Code Python (Picamera2 + aiohttp + serial) : ${request}.`;
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-pro-preview',
            contents: prompt,
             config: {
                systemInstruction: HARDWARE_CONTEXT,
                temperature: 0.4,
            }
        });
        return response.text ?? "Erreur code.";
    } catch (error) {
        return "Erreur API.";
    }
};

export const getDetailedDiagnosis = async (healthData: RobotHealth): Promise<string> => {
    const prompt = `Diagnostic Hardware Pi 5 : Utilisation NPU=${healthData.npu.utilization}%, Temp=${healthData.npu.temperature}°C.`;
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-pro-preview',
            contents: prompt,
            config: {
                systemInstruction: HARDWARE_CONTEXT,
                temperature: 0.4,
            }
        });
        return response.text ?? "Erreur diagnostic.";
    } catch (error) {
        return "Erreur API.";
    }
};
