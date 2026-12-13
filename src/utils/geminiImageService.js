/**
 * Gemini AI Image Service for Quran AI Status Cards
 * Uses the Gemini Interactions API with Nano Banana image models
 * strictly with a user-provided API key (no auto-connected key).
 */

import { SURAH_THEME_MAP } from './surahImagePrompts';

// Local storage key for custom user-provided Gemini API key
const GEMINI_STORAGE_KEY = 'quran_ai_gemini_api_key';

// Current Nano Banana image generation models (in priority order)
const GEMINI_IMAGE_MODELS = [
  'gemini-nano-banana-2.1',
  'gemini-3.1-flash-lite-image',
  'gemini-3.1-flash-image',
  'gemini-nano-banana-3',
];

/**
 * Detailed prompt templates tuned for Gemini Image Generation.
 * Strictly adheres to Islamic guidelines: no living faces, no human depictions, no idols.
 * Focuses on sacred architecture, celestial skies, dawn, dunes, and divine light.
 */
const GEMINI_SCENE_PROMPTS = {
  light: "Divine warm golden light rays streaming into an ancient sacred Islamic sanctuary through an ornate arabesque archway, delicate volumetric sunbeams, serene spiritual tranquility, 8k cinematic photorealistic, tranquil and peaceful, completely no people, no living faces",
  night: "A radiant golden crescent moon glowing in a deep sapphire starlit midnight sky with sparkling celestial dust, distant silhouette of elegant minarets and graceful domes, royal dark blue aesthetic, 8k photorealistic, peaceful night, no human figures",
  nature: "An enchanting lush paradise garden (Rawdah) with crystal clear flowing water stream, olive trees, blooming white jasmine, warm golden hour sunbeams filtering through leaves, peaceful and sacred, 8k ultra high definition, no people",
  ocean: "A calm turquoise ocean at sunset with gentle glowing waves lapping on soft golden sand, silhouette of elegant domes on the far horizon, glowing amber and peach clouds, 8k photorealistic landscape, peaceful reflection, no people",
  desert: "Pristine golden desert sand dunes at dawn with sweeping wind ripples, warm amber sunrise casting soft golden light, distant contemplative desert horizon, majestic spiritual stillness, 8k cinematic photography, no people",
  mountain: "Majestic snow-crested mountain peaks illuminated by the first golden light of dawn, soft mist resting in the peaceful valley below, crystal clear river, spiritual awe and grandeur, 8k ultra realistic, no people",
  mosque: "Grand sacred Islamic mosque courtyard paved with polished white marble reflecting golden twilight, illuminated majestic domes and tall minarets, intricate geometric patterns, peaceful sacred stillness, 8k architecture photography, no people",
  sky: "Breathtaking twilight sky filled with ethereal amber, rose-gold, and violet clouds, gentle crescent moon, birds in graceful flight in the far distance, magnificent celestial canvas, 8k photorealistic, no people",
  rain: "Gentle blessing rain falling over an ancient Islamic courtyard garden, water ripples on polished marble stones, lush wet foliage, soft diffused heavenly light, contemplative and deeply soothing, 8k photorealistic, no people",
  fire: "Dramatic desert sunset with deep crimson, amber, and gold twilight sky, ancient stone fortress silhouette on a distant ridge, awe-inspiring atmospheric power and majesty, 8k cinematic photography, no people",
  dawn: "Splendid dawn (Fajr) breaking over an ancient Islamic city with glowing golden domes and minarets shrouded in soft morning mist, pastel skies of peach and lavender, spiritual awakening, 8k photorealistic, no people",
  garden: "Luxurious Islamic courtyard garden with geometric marble fountains, blooming Damask roses and sweet oranges, ornate arched portico, peaceful afternoon golden hour light, 8k masterpiece, no people",
  cave: "Sacred mountain cave interior (like Cave of Hira) opening to a view of the desert horizon at dawn, warm divine golden light pouring into the stone opening, profound spiritual refuge, 8k cinematic, no people",
  stars: "The vast cosmic celestial heavens filled with brilliant constellations, glowing nebulas in deep indigo and sapphire, a slender golden crescent moon, awe-inspiring creation of Allah, 8k ultra high resolution, no people",
  waterfall: "Magnificent cascading mountain waterfall in an oasis paradise, crystal waters flowing into a serene pool, lush date palms and blooming wildflowers, misty golden sunbeams, 8k photorealistic, no people"
};

/**
 * Get the user's custom Gemini API key stored in browser localStorage.
 */
export function getCustomGeminiKey() {
  if (typeof window === 'undefined') return '';
  try {
    const stored = localStorage.getItem(GEMINI_STORAGE_KEY);
    return stored && stored.trim().length > 10 ? stored.trim() : '';
  } catch {
    return '';
  }
}

/**
 * Get the active Gemini API key (strictly user-provided key only; no auto-connected env/server key).
 */
export function getActiveGeminiKey() {
  return getCustomGeminiKey();
}

/**
 * Identify key source: 'custom' | 'none'.
 */
export function getGeminiKeySource() {
  return getCustomGeminiKey() ? 'custom' : 'none';
}

/**
 * Store or clear a custom Gemini API key in localStorage.
 */
export function saveGeminiKey(key) {
  if (typeof window === 'undefined') return;
  try {
    if (!key || key.trim().length === 0) {
      localStorage.removeItem(GEMINI_STORAGE_KEY);
    } else {
      localStorage.setItem(GEMINI_STORAGE_KEY, key.trim());
    }
  } catch (err) {
    console.warn('[GeminiImageService] Failed to persist key:', err);
  }
}

/**
 * Clear the custom user-supplied Gemini API key.
 */
export function clearCustomGeminiKey() {
  saveGeminiKey('');
}

/**
 * Check if a user-provided Gemini API key is configured.
 */
export function hasGeminiKey() {
  return Boolean(getCustomGeminiKey());
}

/**
 * Build the Gemini Image prompt for a specific Surah.
 */
export function buildGeminiPrompt(surahNumber, ayahNumber = 1, surahName = '', aspectRatio = 'status') {
  const category = SURAH_THEME_MAP[surahNumber] || 'mosque';
  const baseDescription = GEMINI_SCENE_PROMPTS[category] || GEMINI_SCENE_PROMPTS.mosque;
  const ratioText = aspectRatio === 'status'
    ? 'Vertical 9:16 aspect ratio smartphone wallpaper format'
    : 'Square 1:1 aspect ratio format';
  const verseLabel = surahName || `Surah ${surahNumber}${ayahNumber ? `:${ayahNumber}` : ''}`;

  return `${ratioText}. High resolution spiritual background image for Quran reflection. Theme: ${verseLabel}. ${baseDescription}. Clean atmospheric composition with soft vignette, optimal for typography overlay in center, 8k masterpiece, completely no human faces, no living figures, no idols.`;
}

function classifyGeminiError(status, errMsg = '', errorCode = '') {
  const msgLower = String(errMsg).toLowerCase();
  const codeLower = String(errorCode).toLowerCase();

  if (
    status === 402 ||
    codeLower === 'payment_required' ||
    msgLower.includes('prepayment credits') ||
    msgLower.includes('billing')
  ) {
    return {
      isKeyError: true,
      errorType: 'billing_depleted',
      friendlyMessage:
        'Your Gemini API prepayment credits are depleted. Top up credits in Google AI Studio (ai.studio/projects) or enter another API key below.',
    };
  }

  if (
    status === 401 ||
    status === 403 ||
    msgLower.includes('api key') ||
    msgLower.includes('api_key') ||
    msgLower.includes('permission') ||
    msgLower.includes('unauthorized')
  ) {
    return {
      isKeyError: true,
      errorType: 'invalid_key',
      friendlyMessage: errMsg || 'Invalid or unauthorized Gemini API key. Please check and enter a valid key.',
    };
  }

  if (status === 429 || msgLower.includes('quota') || msgLower.includes('rate limit')) {
    return {
      isKeyError: true,
      errorType: 'quota_exceeded',
      friendlyMessage: errMsg || 'Gemini API quota exceeded. Wait a moment or enter another API key.',
    };
  }

  if (status === 400 && msgLower.includes('key')) {
    return {
      isKeyError: true,
      errorType: 'invalid_key',
      friendlyMessage: errMsg,
    };
  }

  return {
    isKeyError: false,
    errorType: 'api_error',
    friendlyMessage: errMsg || `HTTP ${status}: Failed to generate image`,
  };
}

function extractImageUrlFromResponse(data) {
  // 1. Interactions API timeline steps format
  const steps = Array.isArray(data?.steps) ? data.steps : [];
  for (let i = steps.length - 1; i >= 0; i--) {
    const step = steps[i];
    if (step?.type !== 'model_output' && !Array.isArray(step?.content)) continue;
    for (const item of step.content || []) {
      if (item?.type === 'image' && item?.data) {
        const mimeType = item.mime_type || 'image/jpeg';
        return `data:${mimeType};base64,${item.data}`;
      }
    }
  }

  // 2. Fallback for generateContent inlineData format
  const parts = data?.candidates?.[0]?.content?.parts || [];
  for (const part of parts) {
    if (part?.inlineData?.data) {
      const mimeType = part.inlineData.mimeType || 'image/jpeg';
      return `data:${mimeType};base64,${part.inlineData.data}`;
    }
  }

  return null;
}

/**
 * Generate image using Gemini Nano Banana models via Interactions API.
 * Strictly requires a user-entered API key (customKey or localStorage).
 */
export async function generateGeminiStatusImage({
  surahNumber = 1,
  ayahNumber = 1,
  surahName = '',
  aspectRatio = 'status',
  customKey = ''
}) {
  const activeKey = (typeof customKey === 'string' ? customKey.trim() : '') || getCustomGeminiKey();
  const prompt = buildGeminiPrompt(surahNumber, ayahNumber, surahName, aspectRatio);
  const targetAspect = aspectRatio === 'status' ? '9:16' : '1:1';

  if (!activeKey) {
    return {
      success: false,
      error: 'No Gemini API key connected. Enter your own Google AI Studio API key below to generate Gemini AI backgrounds.',
      isKeyError: true,
      errorType: 'missing_key',
      prompt,
      keySource: 'none',
    };
  }

  let lastError = 'Gemini model did not return image data. Please check your API key and billing status.';

  for (const model of GEMINI_IMAGE_MODELS) {
    try {
      const res = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': activeKey,
        },
        body: JSON.stringify({
          model,
          input: prompt,
          response_format: {
            type: 'image',
            mime_type: 'image/jpeg',
            aspect_ratio: targetAspect,
            image_size: '1K',
          },
        }),
      });

      const data = await res.json();
      const errorObj = Array.isArray(data) ? data[0]?.error : data?.error;

      if (!res.ok || errorObj) {
        const rawMsg = errorObj?.message || `HTTP ${res.status}: Failed to generate image`;
        const classified = classifyGeminiError(res.status, rawMsg, errorObj?.code || errorObj?.status);
        lastError = classified.friendlyMessage;
        console.warn(`[Gemini Image API error with ${model}]:`, rawMsg);

        if (classified.isKeyError) {
          return {
            success: false,
            error: classified.friendlyMessage,
            isKeyError: true,
            errorType: classified.errorType,
            prompt,
            keySource: 'custom',
          };
        }
        continue;
      }

      const imageUrl = extractImageUrlFromResponse(data);
      if (imageUrl) {
        return {
          success: true,
          imageUrl,
          prompt,
          keySource: 'custom',
        };
      }
    } catch (err) {
      lastError = err.message || 'Network error calling Gemini API';
      console.warn(`[Gemini Image network error with ${model}]:`, err);
    }
  }

  return {
    success: false,
    error: lastError,
    isKeyError: false,
    errorType: 'generation_failed',
    prompt,
    keySource: 'custom',
  };
}

export default {
  getCustomGeminiKey,
  getActiveGeminiKey,
  getGeminiKeySource,
  saveGeminiKey,
  clearCustomGeminiKey,
  hasGeminiKey,
  buildGeminiPrompt,
  generateGeminiStatusImage,
};
