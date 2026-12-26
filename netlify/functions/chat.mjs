import { GoogleGenAI } from "@google/genai";

export default async (req) => {
  if (req.method !== "POST") {
    return Response.json({ error: "Method Not Allowed. Use POST." }, { status: 405 });
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  const prompt = typeof body?.prompt === "string" ? body.prompt.trim() : "";
  if (!prompt) {
    return Response.json({ error: "Prompt is required." }, { status: 400 });
  }

  try {
    // Netlify AI Gateway supplies the Gemini credentials at runtime.
    const ai = new GoogleGenAI({});
    const response = await ai.models.generateContent({
      model: "gemini-3.8-flash",
      contents: prompt
    });

    return Response.json({ reply: response.text || "No response generated." });
  } catch (err) {
    console.error("Gemini request failed:", err);
    if (err?.status === 429) {
      return Response.json(
        { error: "Too many requests right now. Please try again in a minute." },
        { status: 429 }
      );
    }
    return Response.json({ error: "Failed to get a response from Gemini." }, { status: 502 });
  }
};
