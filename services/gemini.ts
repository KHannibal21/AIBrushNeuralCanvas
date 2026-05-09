// services/gemini.ts
// AI Brush Image Generation Service — Final Production Version
// Этап 1: Профессиональное улучшение промпта через Gemini API с fallback по моделям
// Этап 2: Генерация изображения через Pollinations.ai (Flux)

const GEMINI_API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY ?? '';

// Приоритетный список текстовых моделей Gemini
const TEXT_MODELS = [
  'gemini-3.1-flash-lite-preview',
  'gemini-2.5-flash-lite',
  'gemini-2.0-flash',
  'gemini-2.0-flash-001',
  'gemini-2.0-flash-lite',
  'gemini-2.0-flash-lite-001',
  'gemini-2.5-flash-lite',
  'gemini-2.5-flash',
  'gemini-3-pro-preview',
] as const;

if (!GEMINI_API_KEY) {
  console.warn('⚠️ EXPO_PUBLIC_GEMINI_API_KEY не задан в .env');
}

// ========== Типы ==========
export interface GeminiImageResponse {
  base64: string;
  mimeType: string;
  modelUsed: string;
  text?: string;
  originalPrompt?: string;
  enhancedPrompt?: string;
}

export interface GeminiError {
  message: string;
  code?: number | string;
  allErrors?: { model: string; error: string }[];
}

// ========== Локальное улучшение промпта (fallback) ==========
function enhancePromptLocally(userPrompt: string): string {
  const qualityModifiers = 'highly detailed, sharp focus, 8k, professional photography, cinematic lighting';
  const enhancedPrompt = `${userPrompt}, ${qualityModifiers}`;
  console.log(`📝 [Local Fallback] Улучшено локально: "${enhancedPrompt}"`);
  return enhancedPrompt;
}

// ========== Улучшение промпта через Gemini ==========
async function enhancePromptWithGemini(userPrompt: string): Promise<string> {
  if (!GEMINI_API_KEY) {
    console.warn('⚠️ Нет ключа Gemini, использую локальное улучшение');
    return enhancePromptLocally(userPrompt);
  }

  const systemPrompt = `You are an expert AI prompt engineer specializing in image generation with the Flux model on Pollinations.ai.
Transform the user's simple description into a detailed, professional English prompt optimized for Flux.

Critical Rules:
- Avoid negations: describe what you WANT to see, never use "no", "not", "without".
- Be specific: use precise details about subject, action, environment, lighting, mood, style.
- Structure: [Main Subject], [Action/Pose], [Environment], [Lighting/Mood], [Style], [Quality Modifiers].
- Always include quality modifiers: "highly detailed", "sharp focus", "8k", "professional photography", "cinematic lighting".
- Keep it under 100 words.
- Output ONLY the enhanced prompt in English, no quotes or explanations.`;

  const userMessage = `Transform this prompt: "${userPrompt}"`;

  for (const model of TEXT_MODELS) {
    try {
      console.log(`🔄 [Gemini Text] Попытка через модель: ${model}`);

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000);

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_API_KEY}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            system_instruction: { parts: [{ text: systemPrompt }] },
            contents: [{ parts: [{ text: userMessage }] }],
            generationConfig: { temperature: 0.1, maxOutputTokens: 256 },
          }),
          signal: controller.signal,
        }
      );

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Gemini API ${response.status}: ${errorText}`);
      }

      const data = await response.json();
      const enhancedPrompt = data.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!enhancedPrompt) throw new Error('Пустой ответ от Gemini');

      console.log(`✅ [Gemini Text] Успешно с моделью: ${model}`);
      console.log(`📝 Оригинал: "${userPrompt}"`);
      console.log(`✨ Улучшено: "${enhancedPrompt.trim()}"`);

      return enhancedPrompt.trim();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.warn(`❌ [Gemini Text] Ошибка ${model}:`, errorMessage);
    }
  }

  console.warn('⚠️ Все текстовые модели Gemini недоступны, использую локальное улучшение');
  return enhancePromptLocally(userPrompt);
}

// ========== Генерация изображения через Pollinations.ai ==========
async function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      const base64 = result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

async function generateWithPollinations(prompt: string): Promise<{ base64: string; mimeType: string }> {
  const encodedPrompt = encodeURIComponent(prompt);
  const url = `https://image.pollinations.ai/prompt/${encodedPrompt}?model=flux&width=1024&height=1024&nologo=true&enhance=true`;

  console.log('🔄 [Pollinations] Генерация изображения...');

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 30000);

  try {
    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`Pollinations.ai HTTP error ${response.status}`);
    }

    const blob = await response.blob();
    const base64 = await blobToBase64(blob);

    return { base64, mimeType: 'image/png' };
  } catch (error) {
    clearTimeout(timeoutId);
    throw error;
  }
}

// ========== Основная экспортируемая функция ==========
export async function generateImage(userPrompt: string): Promise<GeminiImageResponse> {
  try {
    // Этап 1: Улучшение промпта
    const enhancedPrompt = await enhancePromptWithGemini(userPrompt);

    // Этап 2: Генерация изображения
    const { base64, mimeType } = await generateWithPollinations(enhancedPrompt);

    console.log('✅ [Pollinations] Изображение успешно сгенерировано');

    return {
      base64,
      mimeType,
      modelUsed: 'Gemini + Pollinations.ai (flux)',
      originalPrompt: userPrompt,
      enhancedPrompt,
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error('❌ Ошибка генерации:', errorMessage);
    throw {
      message: 'Суретті генерациялау мүмкін болмады',
      code: 'GENERATION_FAILED',
      allErrors: [{ model: 'Pipeline', error: errorMessage }],
    } as GeminiError;
  }
}

export async function generateImageBase64(prompt: string): Promise<string> {
  const result = await generateImage(prompt);
  return result.base64;
}

export async function generateImageWithTimeout(
  prompt: string,
  timeoutMs: number = 45000
): Promise<GeminiImageResponse> {
  return Promise.race([
    generateImage(prompt),
    new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('Генерация уақыты асып кетті')), timeoutMs)
    ),
  ]);
}