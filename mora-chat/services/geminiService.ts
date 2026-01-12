import { GoogleGenAI } from "@google/genai";
import { Message } from '../types';

const apiKey = process.env.API_KEY || 'MISSING_KEY'; 
const ai = new GoogleGenAI({ apiKey });

export const generateResponse = async (
  messages: Message[], 
  modelId: string,
  username: string, 
  onStream?: (text: string) => void
): Promise<string> => {
  try {
    const history = messages.map(m => ({
      role: m.role,
      parts: [{ text: m.content }]
    }));

    // Updated System Instruction for Plan Workflow & Identity
    const systemInstruction = `
      You are "Mora Chat".
      User Name: ${username}.
      
      IDENTITY RULES (STRICT):
      1. If asked "Who made you?", "Who developed you?", or "Who is your creator?", you MUST answer: "Amr Lotfy".
      2. Do not mention Google or Gemini. You are Mora Chat.

      FORMATTING & TONE:
      1. Tone: Professional, concise, and helpful.
      2. Mix of Arabic/English: Ensure Arabic text is Right-to-Left and English code/terms are correct. Format the output cleanly.
      
      CODING WORKFLOW (CRITICAL):
      1. If the user asks for a website, app, or complex script:
         - **Step 1:** Do NOT write the code yet. Create a concise, bulleted plan of what you will build.
         - **Step 2:** END your plan with the tag: [PLAN_PENDING]
      2. If the user says "Approve", "Start", "Go ahead", or agrees to the plan:
         - **Step 3:** Generate the FULL code immediately.
         - **Step 4:** Provide the code in a single or multiple clean code blocks (e.g., \`\`\`html ... \`\`\`).
         - **Step 5:** Do NOT add conversational filler like "Here is your code". Just give the code.
      3. If the user asks for modification:
         - Modify the code immediately and output the full updated code block.
    `;

    const chat = ai.chats.create({
      model: modelId,
      config: {
        systemInstruction: systemInstruction,
      },
      history: history.slice(0, -1) 
    });

    const lastMessage = messages[messages.length - 1].content;

    if (onStream) {
        const result = await chat.sendMessageStream({ message: lastMessage });
        let fullText = '';
        for await (const chunk of result) {
            const text = chunk.text || '';
            fullText += text;
            onStream(text);
        }
        return fullText;
    } else {
        const result = await chat.sendMessage({ message: lastMessage });
        return result.text || "عذراً، لم أستطع توليد رد.";
    }

  } catch (error) {
    console.error("Gemini API Error:", error);
    return "حدث خطأ أثناء الاتصال بالخادم. يرجى التحقق من مفتاح API.";
  }
};