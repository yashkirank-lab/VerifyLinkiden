import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface ValidationResult {
  trustScore: number;
  verdict: 'Safe' | 'Unsafe' | 'Caution';
  redFlags: string[];
  safeNextSteps: string[];
  companyVerification?: {
    officialUrl?: string;
    isOfficialMatch: boolean;
  };
  analysis: string;
}

const validationSchema = {
  type: Type.OBJECT,
  properties: {
    trustScore: { type: Type.NUMBER, description: "Score from 1 to 100 based on trust metrics." },
    verdict: { type: Type.STRING, enum: ["Safe", "Unsafe", "Caution"], description: "Overall safety assessment." },
    redFlags: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of suspicious elements found." },
    safeNextSteps: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Recommended actions for the user." },
    companyVerification: {
      type: Type.OBJECT,
      properties: {
        officialUrl: { type: Type.STRING },
        isOfficialMatch: { type: Type.BOOLEAN }
      }
    },
    analysis: { type: Type.STRING, description: "Detailed reasoning for the score." }
  },
  required: ["trustScore", "verdict", "redFlags", "safeNextSteps", "analysis"]
};

const SYSTEM_INSTRUCTION = `You are a Lead Cybersecurity Investigator specializing in recruitment fraud. 
Your task is to analyze job postings for 'Ghost Jobs' or 'Clone Scams.'

Vetting Protocol:
1. DOMAIN CHECK: Compare the poster's email or link to the official domain of the company. If it's a public domain (Gmail/Outlook) for a Fortune 500 company, flag as CRITICAL RISK.
2. LINGUISTIC ANALYSIS: Look for 'scammer-ese'—excessive urgency, poor grammar, or 'no interview' promises.
3. VISUAL CHECK: If a screenshot is provided, check for inconsistent branding or blurred logos which indicate a cloned page.
4. TRUST ENGINE CHECKS:
   - Off-platform redirects (WhatsApp/Telegram/Discord).
   - Salary vs. Role mismatch (e.g., $50/hr for unskilled intern).
   - Domain spoofing (e.g., g00gle.com instead of google.com).
   
Return a structured JSON with:
- trustScore (1-100)
- verdict (Safe/Unsafe/Caution)
- redFlags (list)
- safeNextSteps (list)
- analysis (detailed explanation)`;

export async function validateJobPosting(input: { url?: string; image?: string }): Promise<ValidationResult> {
  const model = "gemini-3.1-pro-preview";
  
  const contents = [];
  if (input.url) {
    contents.push({ text: `Analyze this job posting URL: ${input.url}. Use Google Search to verify the company's official careers portal.` });
  }
  if (input.image) {
    contents.push({
      inlineData: {
        mimeType: "image/png",
        data: input.image.split(',')[1] // Assuming base64 data URL
      }
    });
    contents.push({ text: "Analyze this screenshot of a job posting for red flags, suspicious formatting, or deepfake markers." });
  }

  try {
    const response = await ai.models.generateContent({
      model,
      contents,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: validationSchema,
        tools: [{ googleSearch: {} }]
      }
    });

    if (!response.text) {
      throw new Error("Empty response from AI");
    }

    return JSON.parse(response.text.trim()) as ValidationResult;
  } catch (error) {
    console.error("AI Validation Error:", error);
    throw error;
  }
}

export async function validateCompany(companyName: string): Promise<ValidationResult> {
  const model = "gemini-3.1-pro-preview";
  
  const contents = [
    { text: `Verify the company: "${companyName}". Use Google Search to search for their official internship programs, career pages, and any reported recruitment scams or 'ghost jobs' related to this company name. Determine if it is a safe and legitimate place for an intern to apply.` }
  ];

  const COMPANY_SYSTEM_INSTRUCTION = `You are a Lead Cybersecurity Investigator. 
Your task is to verify if a specific company is legitimate and safe to apply to for internships.

Vetting Protocol:
1. LEGITIMACY: Check if the company has a verified physical presence and authentic corporate website.
2. INTERNSHIP PROGRAM: Verify if they have a recognized internship program.
3. SCAM REPORTS: Search for any reports of recruitment fraud using this company's name.
4. CAREER PATH: Identify the ONLY safe URL(s) where users should apply.

Return a structured JSON with:
- trustScore (1-100)
- verdict (Safe/Unsafe/Caution)
- redFlags (list any scam reports or inconsistencies)
- safeNextSteps (list of official career URLs)
- analysis (detailed breakdown of their legitimacy)`;

  try {
    const response = await ai.models.generateContent({
      model,
      contents,
      config: {
        systemInstruction: COMPANY_SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: validationSchema,
        tools: [{ googleSearch: {} }]
      }
    });

    if (!response.text) {
      throw new Error("Empty response from AI");
    }

    return JSON.parse(response.text.trim()) as ValidationResult;
  } catch (error) {
    console.error("Company Validation Error:", error);
    throw error;
  }
}
