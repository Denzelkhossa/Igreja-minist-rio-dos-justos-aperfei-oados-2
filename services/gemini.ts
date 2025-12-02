import { GoogleGenAI, Modality } from "@google/genai";
import { GeminiResponse, MapSearchResult } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Chat with Gemini (AI Assistant)
 * Uses gemini-3-pro-preview for advanced reasoning and church context.
 */
export const chatWithGemini = async (message: string): Promise<string> => {
  try {
    const model = 'gemini-3-pro-preview';
    const response = await ai.models.generateContent({
      model,
      contents: message,
      config: {
        systemInstruction: "Você é o assistente virtual do IMJA (Ministério dos Justos Aperfeiçoados). Responda com amor, sabedoria bíblica e foco em ajudar os membros da igreja. Use versículos quando apropriado. Seja breve e acolhedor.",
      }
    });
    return response.text || "Desculpe, não consegui processar sua mensagem no momento.";
  } catch (error) {
    console.error("Gemini Chat Error:", error);
    return "Ocorreu um erro ao conectar com o assistente. Tente novamente mais tarde.";
  }
};

/**
 * Text to Speech
 * Uses gemini-2.5-flash-preview-tts to read posts or Bible verses.
 */
export const generateSpeech = async (text: string): Promise<string | null> => {
  try {
    const model = "gemini-2.5-flash-preview-tts";
    const response = await ai.models.generateContent({
      model,
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' }, // 'Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr'
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    return base64Audio || null;
  } catch (error) {
    console.error("Gemini TTS Error:", error);
    return null;
  }
};

/**
 * Maps Grounding
 * Uses gemini-2.5-flash with googleMaps tool to find locations.
 */
export const askWithMaps = async (query: string, userLocation?: { lat: number, lng: number }): Promise<GeminiResponse> => {
  try {
    const model = "gemini-2.5-flash";
    const config: any = {
      tools: [{ googleMaps: {} }],
    };

    if (userLocation) {
        config.toolConfig = {
            retrievalConfig: {
                latLng: {
                    latitude: userLocation.lat,
                    longitude: userLocation.lng
                }
            }
        };
    }

    const response = await ai.models.generateContent({
      model,
      contents: query,
      config
    });

    const text = response.text || "Não encontrei informações sobre isso.";
    
    // Extract grounding chunks if available
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    const links: MapSearchResult[] = [];

    if (groundingChunks) {
        groundingChunks.forEach((chunk: any) => {
            if (chunk.web?.uri && chunk.web?.title) {
                links.push({ title: chunk.web.title, uri: chunk.web.uri });
            }
            // Check specifically for maps chunks if the structure differs, 
            // but standard grounding usually returns sources. 
            // Adjusting based on documentation:
            // groundingChunks.maps.uri might be available
             if (chunk.maps?.uri && chunk.maps?.title) {
                links.push({ title: chunk.maps.title, uri: chunk.maps.uri });
            }
        });
    }

    return { text, groundingLinks: links };

  } catch (error) {
    console.error("Gemini Maps Error:", error);
    return { text: "Erro ao consultar o mapa." };
  }
};

export const decodeAudio = (base64String: string): ArrayBuffer => {
    const binaryString = atob(base64String);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes.buffer;
}
