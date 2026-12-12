/**
 * Re-exporting from unified AI Client for backward compatibility
 */
export { AIClient, callGeminiAPI } from './aiClient';
export const explainPhysicalPhenomenon = async (params: any) => {
    const { callGeminiAPI } = await import('./aiClient');
    return callGeminiAPI(params);
};
