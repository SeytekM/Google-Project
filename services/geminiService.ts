import { GoogleGenAI, Type, Schema, Modality } from "@google/genai";
import { AnalysisResult, BuildingType, Coordinates } from "../types";

// Helper to get AI instance safely
const getAI = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) throw new Error("API Key not found in environment");
  return new GoogleGenAI({ apiKey });
};

// --- Land Analysis ---

const analysisSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    score: { type: Type.NUMBER, description: "Оценка от 0 до 100" },
    summary: { type: Type.STRING, description: "Краткий вывод (2-3 предложения)" },
    explanation: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Список из 5-10 пунктов с объяснением оценки (сильные/слабые стороны)"
    },
    recommendations: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Рекомендации по улучшению"
    },
    clarifications: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Что уточнить у пользователя"
    }
  },
  required: ["score", "summary", "explanation", "recommendations", "clarifications"]
};

export const analyzeLand = async (
  coords: Coordinates[],
  buildingType: BuildingType
): Promise<AnalysisResult> => {
  const ai = getAI();
  const centerLat = coords.reduce((sum, c) => sum + c.lat, 0) / coords.length;
  const centerLng = coords.reduce((sum, c) => sum + c.lng, 0) / coords.length;

  const prompt = `
    Проанализируй земельный участок в городе Бишкек для строительства объекта типа: "${buildingType}".
    Координаты центра участка: ${centerLat}, ${centerLng}.
    
    Ты — SmartBuilder Assistant, эксперт по градостроительству в Бишкеке.
    
    Учитывай:
    - Расположение и район (Бишкек)
    - Транспортную доступность
    - Инфраструктуру (школы, больницы и т.д.)
    - Экологию
    - Плотность застройки
    
    Ответ верни строго в формате JSON.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
        systemInstruction: "Ты — SmartBuilder Assistant, ИИ-консультант по оценке земельных участков в городе Бишкек. Отвечай коротко, понятно, профессионально."
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text) as AnalysisResult;
  } catch (error) {
    console.error("Land Analysis Error:", error);
    throw error;
  }
};

// --- Chatbot ---

export const chatWithBot = async (history: {role: string, parts: {text: string}[]}[], message: string): Promise<string> => {
  const ai = getAI();
  const chat = ai.chats.create({
    model: 'gemini-3-pro-preview',
    history: history,
    config: {
        systemInstruction: "Ты — SmartBuilder Assistant, ИИ-консультант по оценке земельных участков в городе Бишкек. Отвечай на вопросы пользователя о строительстве, нормах и районах Бишкека."
    }
  });

  const result = await chat.sendMessage({ message });
  return result.text || "Извините, я не смог сгенерировать ответ.";
};

// --- Image Analysis ---

export const analyzeImage = async (base64Image: string, promptText: string): Promise<string> => {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: base64Image
            }
          },
          { text: promptText || "Проанализируй это изображение строительной площадки. Какие риски или преимущества ты видишь?" }
        ]
      },
      config: {
          systemInstruction: "Ты — эксперт по строительству. Анализируй фото участка."
      }
    });
    return response.text || "Не удалось проанализировать изображение.";
  } catch (error) {
    console.error("Image Analysis Error:", error);
    throw error;
  }
};

// --- Text to Speech ---

// Audio utilities
function decode(base64: string) {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
}
  
async function decodeAudioData(
    data: Uint8Array,
    ctx: AudioContext,
    sampleRate: number,
    numChannels: number,
  ): Promise<AudioBuffer> {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
  
    for (let channel = 0; channel < numChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < frameCount; i++) {
        channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
      }
    }
    return buffer;
}

export const speakText = async (text: string): Promise<void> => {
    const ai = getAI();
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash-preview-tts",
            contents: [{ parts: [{ text }] }],
            config: {
                responseModalities: [Modality.AUDIO],
                speechConfig: {
                    voiceConfig: {
                        prebuiltVoiceConfig: { voiceName: 'Kore' },
                    },
                },
            },
        });

        const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (!base64Audio) throw new Error("No audio data returned");

        const outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({sampleRate: 24000});
        const outputNode = outputAudioContext.createGain();
        outputNode.connect(outputAudioContext.destination);

        const audioBuffer = await decodeAudioData(
            decode(base64Audio),
            outputAudioContext,
            24000,
            1,
        );
        
        const source = outputAudioContext.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(outputNode);
        source.start();

    } catch (error) {
        console.error("TTS Error:", error);
        throw error;
    }
}
