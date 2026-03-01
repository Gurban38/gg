import { GoogleGenAI } from '@google/genai';

export const getAI = async (requirePaid = false) => {
  if (requirePaid) {
    // @ts-ignore
    if (window.aistudio && !(await window.aistudio.hasSelectedApiKey())) {
      // @ts-ignore
      await window.aistudio.openSelectKey();
    }
  }
  
  // @ts-ignore
  const key = (typeof process !== 'undefined' && process.env && process.env.API_KEY) || process.env.GEMINI_API_KEY;
  if (!key) {
    throw new Error("API Key is missing.");
  }
  
  return new GoogleGenAI({ apiKey: key });
};
