import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export const matchCandidate = async (jobDescription: string, candidateProfile: string) => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Analiza la compatibilidad entre este puesto y el candidato.
    Puesto: ${jobDescription}
    Candidato: ${candidateProfile}
    
    Responde en formato JSON con:
    - matchScore (0-100)
    - summary (breve resumen de por qué encaja o no)
    - keySkills (lista de habilidades clave encontradas)
    - gaps (lista de habilidades faltantes)`,
    config: {
      responseMimeType: "application/json"
    }
  });

  return JSON.parse(response.text || "{}");
};
