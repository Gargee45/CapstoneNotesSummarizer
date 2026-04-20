import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export type SummaryLength = 'short' | 'medium' | 'detailed';

export async function summarizeNotes(content: string, length: SummaryLength) {
  const lengthInstruction = {
    short: "Provide a very concise summary (2-3 bullet points or a short paragraph).",
    medium: "Provide a balanced summary (4-6 bullet points or a medium paragraph).",
    detailed: "Provide a comprehensive summary (detailed bullet points and multiple paragraphs if necessary)."
  }[length];

  const systemInstruction = `You are a professional note summarizer. 
  Your goal is to extract the key insights, main topics, and actionable items from the provided text.
  ${lengthInstruction}
  Use clear, professional, yet engaging language. Use markdown formatting for readability.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: content,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    return response.text || "Could not generate summary.";
  } catch (error) {
    console.error("Error summarizing notes:", error);
    throw new Error("Failed to summarize notes. Please check your API key or try again later.");
  }
}
