import { GoogleGenAI, Type } from "@google/genai";
import { AISuggestion } from "../types";

export const getSmartBreakdown = async (taskTitle: string, taskDescription: string): Promise<AISuggestion | null> => {
  const apiKey = (window as any).process?.env?.API_KEY || (import.meta as any).env?.VITE_GEMINI_API_KEY;
  if (!apiKey) return null;

  const ai = new GoogleGenAI({ apiKey });
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Break down the following task into 3-5 manageable, actionable steps for a student: "${taskTitle}". Description: "${taskDescription}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            steps: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["title", "steps"]
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text.trim()) as AISuggestion;
    }
    return null;
  } catch (error) {
    console.error("Gemini breakdown error:", error);
    return null;
  }
};