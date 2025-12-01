
import { GoogleGenAI, Type, Schema } from "@google/genai";
import { OKRContext, Objective, AIReviewResult } from "../types";

const apiKey = process.env.API_KEY || "";
const ai = new GoogleGenAI({ apiKey });

const okrSchema: Schema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      content: { type: Type.STRING, description: "The Objective statement" },
      krs: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            content: { type: Type.STRING, description: "Key Result description" },
            metric: { type: Type.STRING, description: "The measurement metric string (e.g. '10 -> 20')" },
            unit: { type: Type.STRING, description: "Unit of measurement (e.g. '%', 'users', 'ms')" },
            startValue: { type: Type.NUMBER, description: "Starting value" },
            targetValue: { type: Type.NUMBER, description: "The numerical target to achieve" },
          },
          required: ["content", "metric", "unit", "startValue", "targetValue"],
        },
      },
    },
    required: ["content", "krs"],
  },
};

export const generateOKRDrafts = async (context: OKRContext): Promise<Partial<Objective>[]> => {
  const model = "gemini-2.5-flash";
  
  const prompt = `
    Role: ${context.role}
    Department: ${context.department}
    Focus Area: ${context.focusArea}

    Act as an OKR expert. Generate 2-3 high-quality, ambitious but realistic Objectives with 2-3 Key Results each based on the context above.
    Ensure Key Results are S.M.A.R.T.
    For 'startValue', assume a reasonable baseline (often 0, or current metric).
    For 'targetValue', provide the goal number.
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: okrSchema,
        systemInstruction: "You are a specialized enterprise coach helping employees write clear, measurable OKRs.",
      },
    });

    if (response.text) {
      const rawData = JSON.parse(response.text);
      // Map to internal structure
      return rawData.map((obj: any) => ({
        id: crypto.randomUUID(),
        content: obj.content,
        cycle: "Current Cycle",
        progressRate: 0,
        score: 0,
        year: new Date().getFullYear().toString(),
        krs: obj.krs.map((kr: any) => ({
          id: crypto.randomUUID(),
          content: kr.content,
          metric: kr.metric,
          unit: kr.unit,
          currentValue: kr.startValue || 0,
          startValue: kr.startValue || 0,
          targetValue: kr.targetValue,
          weight: 100 / obj.krs.length,
          confidence: 50,
          progressRate: 0,
          progressRecords: []
        })),
      }));
    }
    return [];
  } catch (error) {
    console.error("Failed to generate OKRs:", error);
    throw error;
  }
};

const reviewSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    score: { type: Type.NUMBER, description: "Overall performance score 0-100" },
    summary: { type: Type.STRING, description: "Executive summary of the cycle" },
    strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
    weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
    suggestions: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Actionable advice for next cycle" },
  },
};

export const generateOKRReview = async (objectives: Objective[], notes: string): Promise<AIReviewResult> => {
  const model = "gemini-2.5-flash";

  // Summarize OKRs including history logs
  const dataSummary = objectives.map(o => 
    `Objective: ${o.content} (Current: ${Math.round(o.progressRate)}%)
     Key Results:
     ${o.krs.map(k => {
         const logs = k.progressRecords?.map(r => `  - [${new Date(r.timestamp).toLocaleDateString()}] ${r.content} (${r.percent}%)`).join('\n') || "  No updates logged.";
         return `
         KR: ${k.content}
         Status: ${k.progressRate}% (Target: ${k.targetValue} ${k.unit})
         History Logs:
         ${logs}
         `;
     }).join('\n')}
    `
  ).join('\n\n');

  const prompt = `
    Analyze the following OKR performance data for the cycle. Pay special attention to the 'History Logs' to understand the user's daily progress and challenges.
    
    Data:
    ${dataSummary}

    User Reflection Notes:
    "${notes}"

    Provide a constructive retrospective review.
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: reviewSchema,
      },
    });

    if (response.text) {
      return JSON.parse(response.text) as AIReviewResult;
    }
    throw new Error("No response text");
  } catch (error) {
    console.error("Failed to review OKRs:", error);
    throw error;
  }
};
