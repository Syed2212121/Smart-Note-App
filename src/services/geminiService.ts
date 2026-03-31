import { GoogleGenAI, Type } from "@google/genai";
import { Note } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY as string });

export async function summarizeNote(content: string): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Summarize the following note in 1-2 sentences: ${content}`,
    });
    return response.text || "";
  } catch (error) {
    console.error("Error summarizing note:", error);
    return "";
  }
}

export async function categorizeNote(content: string): Promise<{ category: string; tags: string[] }> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze the following note and provide a category and a list of 3-5 tags. Note content: ${content}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            category: { type: Type.STRING },
            tags: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["category", "tags"]
        }
      }
    });
    const result = JSON.parse(response.text);
    return result;
  } catch (error) {
    console.error("Error categorizing note:", error);
    return { category: "General", tags: [] };
  }
}

export async function getSmartSearchSuggestions(query: string, notes: Note[]): Promise<string[]> {
  try {
    const noteContext = notes.map(n => `Title: ${n.title}, Content: ${n.content}`).join("\n---\n");
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Based on the following notes, suggest 3 search queries that might be helpful for the user based on their input: "${query}". Notes: ${noteContext}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
      }
    });
    return JSON.parse(response.text);
  } catch (error) {
    console.error("Error getting search suggestions:", error);
    return [];
  }
}
