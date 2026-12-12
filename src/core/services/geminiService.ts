
import { AntigravityClient } from './AntigravityService';
import { QuotaManager } from './QuotaManager';
import { callGeminiAPI as callFirebaseGemini } from './aiClient';

// Detect if we should use Firebase Functions (production) or direct API (development)
const USE_FIREBASE_FUNCTIONS = import.meta.env.VITE_USE_FIREBASE_FUNCTIONS === 'true' || import.meta.env.PROD;

const getApiKeys = (): string[] => {
    try {
        const local = localStorage.getItem('GEMINI_API_KEY');
        if (local) {
            return local.split(',').map(k => k.trim()).filter(k => k);
        }
    } catch (e) {
        // Safe check for SSR
    }
    const envKeys = import.meta.env.VITE_GEMINI_API_KEY;
    if (envKeys) {
        return envKeys.split(',').map((k: string) => k.trim()).filter((k: string) => k);
    }
    return [];
};

// Không cache client ở module-level để đảm bảo luôn dùng key mới nhất từ localStorage
// (Người dùng có thể thay key qua ApiKeyModal → window.reload → getApiKeys() đọc lại)

const getAntigravityClient = () => {
    const currentKeys = getApiKeys();
    if (currentKeys.length === 0) return null;
    return new AntigravityClient(currentKeys);
};

// 1. Physics Chat Response
export const generatePhysicsResponse = async (prompt: string, imageBase64?: string, contextNotes?: string, skipQuotaIncrement = false) => {
    // 1. Check Quota First
    const quota = QuotaManager.checkQuota();
    if (!quota.allowed) {
        return `⚠️ HẾT LƯỢT REQUEST TRONG NGÀY!\n\nBạn đã dùng hết 100 câu hỏi miễn phí.\nHệ thống sẽ reset sau: **${quota.resetTime}**.\nVui lòng quay lại sau nhé! 🌙`;
    }

    let systemInstruction = "Bạn là trợ lý Vật lý (Physical Lab AI). Trả lời ngắn gọn, chính xác bằng tiếng Việt. Dùng LaTeX $...$ cho công thức.";
    if (contextNotes) {
        systemInstruction += `\n\nQUAN TRỌNG: Hãy ưu tiên sử dụng thông tin từ ghi chú sau:\n---\n${contextNotes}\n---`;
    }

    try {
        let result, usedModel;
        const clientEngine = getAntigravityClient();

        if (USE_FIREBASE_FUNCTIONS) {
            // PRODUCTION: Use Railway backend
            console.log("🔒 [GeminiService] Using Railway Backend (Production)");
            try {
                const response: any = await callFirebaseGemini({
                    prompt,
                    imageBase64,
                    systemInstruction,
                    responseMode: 'text'
                });

                if (!response || !response.success) {
                    throw new Error(response?.message || "Backend unavailable");
                }

                result = { response: { text: () => response.text } };
                usedModel = response.usedModel || 'gemini-backend';
            } catch (backendError: any) {
                console.error("Backend error, trying self-healing client fallback:", backendError);
                if (clientEngine) {
                    console.log("🩹 [GeminiService] Self-Healing: Fallback to Client Direct API");
                    const directResult = await clientEngine.generateContent(prompt, imageBase64, systemInstruction);
                    result = directResult.result;
                    usedModel = directResult.usedModel;
                } else {
                    return "⚠️ **AI đang tạm thời bảo trì**\n\nHệ thống AI hiện không khả dụng. Bạn vẫn có thể:\n- Viết ghi chú và tạo flashcard thủ công\n- Cấu hình API Key của riêng bạn trong dashboard để bỏ qua lỗi này.\n\nVui lòng thử lại sau!";
                }
            }
        } else {
            // DEVELOPMENT: Use local API
            console.log("🔓 [GeminiService] Using Direct API (Development)");
            if (!clientEngine) {
                return "⚠️ **Chức năng AI chưa được cấu hình**\n\nVui lòng thiết lập API key trong file .env hoặc cài đặt để sử dụng AI.";
            }
            const directResult = await clientEngine.generateContent(prompt, imageBase64, systemInstruction);
            result = directResult.result;
            usedModel = directResult.usedModel;
        }

        // 2. Increment Quota on Success
        if (!skipQuotaIncrement) {
            QuotaManager.incrementUsage();
        }
        const newQuota = QuotaManager.checkQuota();

        const responseText = result.response.text();

        // 3. Append Quota Info
        if (skipQuotaIncrement) {
            return responseText;
        }
        return `${responseText}\n\n---\n💡 *Còn ${newQuota.remaining} câu hỏi hôm nay.*`;

    } catch (error: any) {
        console.error("Gemini Service Error:", error);
        return "⚠️ **Đã có lỗi xảy ra**\n\nHệ thống AI tạm thời không khả dụng. Vui lòng thử lại sau vài phút!\n\nBạn vẫn có thể sử dụng các tính năng khác của ứng dụng.";
    }
};

// 1.5 Physics Chat Response with Self-Improving Loop (Autocontext Pattern)
export const generateAutocontextResponse = async (prompt: string, imageBase64?: string, contextNotes?: string, iterations: number = 1) => {
    let isRefinementEnabled = false;
    try {
        isRefinementEnabled = localStorage.getItem('GEMINI_REFINEMENT') === 'true';
    } catch (e) {
        // Safe check for SSR
    }

    // Bypass refinement if disabled to prevent token drain and 429 rate limit issues
    if (!isRefinementEnabled) {
        return await generatePhysicsResponse(prompt, imageBase64, contextNotes, false);
    }

    const quota = QuotaManager.checkQuota();
    if (!quota.allowed) {
        return `⚠️ HẾT LƯỢT REQUEST TRONG NGÀY!\n\nBạn đã dùng hết 100 câu hỏi miễn phí.\nHệ thống sẽ reset sau: **${quota.resetTime}**.\nVui lòng quay lại sau nhé! 🌙`;
    }

    // Generate Initial Draft (skip quota increment at this step)
    let currentDraft = await generatePhysicsResponse(prompt, imageBase64, contextNotes, true);
    let finalDraft = currentDraft.trim();
    const clientEngine = getAntigravityClient();

    for (let i = 0; i < iterations; i++) {
        // Step 1: AI Coach evaluates the draft
        const systemInstructionJudge = "Bạn là một Chuyên gia Thẩm định Vật lý khó tính. Hãy đọc câu hỏi và câu trả lời, tìm ra những điểm sai kiến thức, thiếu sót, hoặc diễn đạt khó hiểu. Chỉ trả lời ngắn gọn các điểm cần sửa.";
        const evaluationPrompt = `Câu hỏi ban đầu: "${prompt}"\n\nCâu trả lời hiện tại:\n${finalDraft}\n\nHãy nhận xét và đưa ra gợi ý sửa đổi.`;
        
        let feedback = "";
        try {
            if (USE_FIREBASE_FUNCTIONS) {
                try {
                    const fbResp: any = await callFirebaseGemini({ prompt: evaluationPrompt, systemInstruction: systemInstructionJudge, responseMode: 'text' });
                    feedback = fbResp?.text || "";
                } catch (err) {
                    if (clientEngine) {
                        const dirResult = await clientEngine.generateContent(evaluationPrompt, undefined, systemInstructionJudge);
                        feedback = dirResult.result.response.text();
                    } else throw err;
                }
            } else if (clientEngine) {
                const dirResult = await clientEngine.generateContent(evaluationPrompt, undefined, systemInstructionJudge);
                feedback = dirResult.result.response.text();
            }
        } catch (e) {
            console.error("Autocontext Evaluation Error:", e);
            break;
        }

        if (!feedback) break;

        // Step 2: AI Agent improves the draft based on feedback
        const systemInstructionGen = "Bạn là chuyên gia Vật lý (Physical Lab AI). Trả lời chính xác, dễ hiểu bằng tiếng Việt. Dùng LaTeX $...$ cho công thức.";
        const improvePrompt = `Câu hỏi ban đầu: "${prompt}"\n\nCâu trả lời cũ:\n${finalDraft}\n\nNhận xét từ Giám khảo:\n${feedback}\n\nHãy viết lại câu trả lời hoàn chỉnh, chính xác và tuyệt vời hơn dựa trên nhận xét trên. Không cần giải thích tại sao bạn sửa.`;
        
        try {
            if (USE_FIREBASE_FUNCTIONS) {
                try {
                    const fbResp2: any = await callFirebaseGemini({ prompt: improvePrompt, systemInstruction: systemInstructionGen, responseMode: 'text' });
                    if (fbResp2?.text) {
                        finalDraft = fbResp2.text;
                    }
                } catch (err) {
                    if (clientEngine) {
                        const dirResult2 = await clientEngine.generateContent(improvePrompt, undefined, systemInstructionGen);
                        if (dirResult2.result?.response) {
                            finalDraft = dirResult2.result.response.text();
                        }
                    } else throw err;
                }
            } else if (clientEngine) {
                const dirResult2 = await clientEngine.generateContent(improvePrompt, undefined, systemInstructionGen);
                if (dirResult2.result?.response) {
                    finalDraft = dirResult2.result.response.text();
                }
            }
        } catch (e) {
            console.error("Autocontext Improvement Error:", e);
            break; // Retain current draft if improvement fails
        }
    }

    // Deduct exactly 1 quota at the end of the transaction
    QuotaManager.incrementUsage();
    const newQuota = QuotaManager.checkQuota();
    return `✨ *[Đã được AI thẩm định và cải thiện]*\n\n${finalDraft}\n\n---\n💡 *Còn ${newQuota.remaining} câu hỏi hôm nay.*`;
};

// 2. JSON Generation (Graph, Flashcards, Plan)
export const generateJSON = async (prompt: string, fallbackFn?: () => any) => {
    const quota = QuotaManager.checkQuota();
    if (!quota.allowed) {
        console.warn("Quota exceeded for JSON task");
        if (fallbackFn) return fallbackFn();
        return {};
    }

    try {
        let text;
        const clientEngine = getAntigravityClient();

        if (USE_FIREBASE_FUNCTIONS) {
            // PRODUCTION: Use Firebase Functions
            try {
                const response: any = await callFirebaseGemini({
                    prompt,
                    responseMode: 'json'
                });

                if (!response || !response.success) {
                    throw new Error(response?.message || "Firebase Function failed");
                }

                text = response.text;
            } catch (backendError: any) {
                console.error("Backend error for JSON, trying self-healing client fallback:", backendError);
                if (clientEngine) {
                    console.log("🩹 [GeminiService] Self-Healing (JSON): Fallback to Client Direct API");
                    const directResult = await clientEngine.generateContent(
                        prompt,
                        undefined,
                        undefined,
                        { responseMimeType: "application/json" }
                    );
                    text = directResult.result.response.text();
                } else {
                    throw backendError;
                }
            }
        } else {
            // LOCAL DEV: Direct API
            if (!clientEngine) {
                throw new Error("No API key configured. Set VITE_GEMINI_API_KEY");
            }
            const { result } = await clientEngine.generateContent(
                prompt,
                undefined,
                undefined,
                { responseMimeType: "application/json" }
            );
            text = result.response.text();
        }

        QuotaManager.incrementUsage();
        const cleanText = text.replace(/^```json/, '').replace(/^```/, '').replace(/```$/, '').trim();
        return JSON.parse(cleanText);
    } catch (e) {
        console.error("JSON Generation Error:", e);
        if (fallbackFn) return fallbackFn();
        return {};
    }
};

// 3. Helpers reusing generateJSON
// Stub implementation for getFallback which was removed in bare metal
const getFallbackKnowledgeGraph = () => ({ nodes: [], edges: [] });

export const generateKnowledgeGraph = async (text: string) => {
    const prompt = `Analyze: "${text}". Create Knowledge Graph JSON {nodes:[], edges:[]}.`;
    return generateJSON(prompt, getFallbackKnowledgeGraph);
};

export const generateFlashcards = async (topic: string, count: number = 5) => {
    const prompt = `Create ${count} flashcards for "${topic}". JSON Array {question, answer}.`;
    return generateJSON(prompt, () => []);
};

export const generateGoalPlan = async (goal: string) => {
    const prompt = `Create study plan for "${goal}". JSON {timeline:[]}.`;
    return generateJSON(prompt, () => ({ timeline: [] }));
};

export const analyzeError = async (log: string) => {
    return generateJSON(`Analyze error: ${log}. JSON {rootCause, fix}.`);
};
