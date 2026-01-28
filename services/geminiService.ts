
import { GoogleGenAI, Type } from "@google/genai";
import { SYSTEM_INSTRUCTION } from "../constants";
import { PillCharacteristics, ClinicalInfo, IdentificationResponse } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

const identificationSchema = {
  type: Type.OBJECT,
  properties: {
    candidates: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          drugName: { type: Type.STRING },
          indications: { type: Type.ARRAY, items: { type: Type.STRING } },
          adultDosing: { type: Type.STRING },
          pediatricDosing: { type: Type.STRING },
          doseAdjustments: { type: Type.STRING },
          administration: { type: Type.ARRAY, items: { type: Type.STRING } },
          confidenceScore: { type: Type.NUMBER },
          imprintFound: { type: Type.STRING, description: "The imprint code found on this specific medication." },
          physicalMatch: { type: Type.STRING, description: "Description of the physical appearance." }
        },
        required: ["drugName", "indications", "adultDosing", "administration", "confidenceScore", "imprintFound"]
      }
    },
    summary: { type: Type.STRING, description: "A brief summary of the findings." }
  },
  required: ["candidates", "summary"]
};

export const identifyPillByImage = async (base64Image: string): Promise<IdentificationResponse> => {
  const model = "gemini-3-flash-preview";
  
  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [
        { inlineData: { data: base64Image, mimeType: 'image/jpeg' } },
        { text: "Identify this pill. Look for any visible imprint codes, color, and shape. Provide potential matches from MIMS/Micromedex." }
      ]
    },
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: identificationSchema as any
    }
  });

  return JSON.parse(response.text || "{}");
};

export const identifyPillByManualInput = async (chars: PillCharacteristics): Promise<IdentificationResponse> => {
  const model = "gemini-3-flash-preview";
  const prompt = `SEARCH REQUEST: 
    Imprint Code: ${chars.imprint || 'Unknown'}
    Color: ${chars.color}
    Shape: ${chars.shape}
    Approx Size: ${chars.size}
    
    INSTRUCTIONS:
    1. Prioritize the Imprint Code as the primary identifier.
    2. Cross-reference with MIMS and Micromedex databases.
    3. If multiple pills share this imprint (different strengths or manufacturers), return all potential candidates.
    4. Provide full clinical details for each candidate.`;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: identificationSchema as any
    }
  });

  return JSON.parse(response.text || "{}");
};

export const getClinicalAdvice = async (query: string): Promise<string> => {
  const model = "gemini-3-flash-preview";
  const response = await ai.models.generateContent({
    model,
    contents: query,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
    }
  });
  return response.text || "I'm sorry, I couldn't process that request.";
};
