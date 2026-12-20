export const ALLOWED_STUDIO_VOICES = [
  {
    id: 'ZaidClearConfident',
    label: 'Zaid V4 · Clear, Confident & Emotional',
    bestFor: 'Primary Hinglish creator reels, hooks, storytelling, and crisp CTAs',
  },
  {
    id: 'Charon',
    label: 'Charon · Day 3 Match (Warm Chest Tone)',
    bestFor: 'Deep conversational Hinglish updates and grounded storytelling',
  },
  {
    id: 'Fenrir',
    label: 'Fenrir · Deeper Energetic Baritone',
    bestFor: 'High-impact hooks, trailers, and bold announcements',
  },
  {
    id: 'Orus',
    label: 'Orus · Grounded Authority',
    bestFor: 'Mature secondary character voice and serious narration',
  },
  {
    id: 'Puck',
    label: 'Puck · Youthful Upbeat Creator',
    bestFor: 'Fast-paced tutorials, meme breakdowns, and energetic reels',
  },
  {
    id: 'Zephyr',
    label: 'Zephyr · Smooth Conversational',
    bestFor: 'Calm explainer reels and conversational narration',
  },
  {
    id: 'Kore',
    label: 'Kore · Clear Studio Narrator',
    bestFor: 'Clean structured educational step-by-step reels',
  },
] as const;

export const VOICE_ID_ENUM = [
  'ZaidClearConfident',
  'Charon',
  'Fenrir',
  'Orus',
  'Puck',
  'Zephyr',
  'Kore',
] as const;

export type StudioVoiceId = (typeof VOICE_ID_ENUM)[number];

export const EMOTION_TONE_ENUM = [
  'auto',
  'emotional',
  'excited',
  'calm',
  'serious',
  'playful',
  'curious',
  'confident',
  'sad',
] as const;

export type EmotionToneId = (typeof EMOTION_TONE_ENUM)[number];

export const EMOTION_TONE_DIRECTIVES: Record<EmotionToneId, string> = {
  auto: '',
  emotional:
    'Heartfelt, deeply emotional, tender chest warmth, sincere vulnerable inflection, poignant emphasis on key feelings.',
  excited:
    'High-energy, vibrant, enthusiastic, bright rising hook pitch, punchy excitement on key reveals.',
  calm:
    'Calm, soothing, composed, gentle reflective pacing, soft grounded warmth throughout.',
  serious:
    'Grounded, intense, dramatic weight and conviction, firm authority on every key phrase.',
  playful:
    'Light, smiling, witty, cheeky conversational energy with fun rhythmic lift.',
  curious:
    'Intriguing, suspenseful, questioning upward inflection that pulls the listener in.',
  confident:
    'Bold, assured, crisp creator clarity, resolute forward momentum.',
  sad:
    'Quietly melancholic, reflective, tender low-volume vulnerability, emotional hush on pauses.',
};

export const EMOTION_INTENSITY_ENUM = ['subtle', 'balanced', 'expressive'] as const;

export type EmotionIntensityId = (typeof EMOTION_INTENSITY_ENUM)[number];

export const EMOTION_INTENSITY_DIRECTIVES: Record<EmotionIntensityId, string> = {
  subtle: 'Keep the emotional coloring subtle and restrained with natural micro-shifts.',
  balanced: 'Deliver clear, believable emotional expression without overacting.',
  expressive:
    'Push a strong, unmistakable emotional range with vivid pitch dynamics and expressive delivery.',
};

export const SUPPORTED_DELIVERY_TAGS = [
  '[curious]',
  '[excited]',
  '[serious]',
  '[confident]',
  '[soft]',
  '[softer]',
  '[warm]',
  '[hopeful]',
  '[determined]',
  '[conversational]',
  '[energetic]',
  '[encouraging]',
  '[calm]',
  '[sincere]',
  '[playful]',
  '[upbeat]',
  '[sad]',
  '[sighs]',
  '[light laugh]',
  '[deep]',
  '[short pause]',
  '[pause]',
  '[long pause]',
  '[beat]',
] as const;

export const SAMPLE_ID_ENUM = ['day4-reel', 'v3-guide', 'day3-original'] as const;

export type SampleReelId = (typeof SAMPLE_ID_ENUM)[number];

export const SAMPLE_VIDEO_MAP: Record<SampleReelId, { fileName: string; mimeType: string }> = {
  'day4-reel': {
    fileName: 'day4-reel_e84e5092.mp4',
    mimeType: 'video/mp4',
  },
  'v3-guide': {
    fileName: 'claude-se-fundraiser-reel-guide-v3_cc9b033b.mp4',
    mimeType: 'video/mp4',
  },
  'day3-original': {
    fileName:
      'Day_3-32___Kal_sirf__43_the__aaj__626__57_se_zyada_logon_ne_mera_sapna_aage_badhaya__Top_Suppo_55c78ec7.mp4',
    mimeType: 'video/mp4',
  },
};

export const LANGUAGE_MODE_ENUM = ['hinglish', 'hindi', 'auto', 'english'] as const;
export const CAPTION_STYLE_ENUM = ['reel', 'sentences'] as const;

export const STUDIO_LIMITS = {
  maxScriptChars: 3500,
  maxTitleChars: 80,
  maxStyleDirectionChars: 420,
  maxSearchQueryChars: 80,
  maxSampleLimit: 18,
  maxActivityLimit: 30,
  maxMediaUrlBytes: 25 * 1024 * 1024,
  maxMediaBase64DecodedBytes: 12 * 1024 * 1024,
  minTempo: 0.8,
  maxTempo: 1.35,
  defaultTempo: 1.1,
} as const;

/**
 * Redacts potential secrets, API keys, bearer tokens, or query credentials
 * from error messages before returning them to API or MCP callers.
 */
export function sanitizePublicError(err: unknown, fallback = 'Operation failed.'): string {
  const raw = err instanceof Error ? err.message : typeof err === 'string' ? err : fallback;
  const cleaned = raw
    .replace(/AIza[0-9A-Za-z_-]{10,}/g, '[REDACTED_KEY]')
    .replace(/sk-[0-9A-Za-z_-]{10,}/g, '[REDACTED_KEY]')
    .replace(/Bearer\s+[A-Za-z0-9._~+/=-]+/gi, 'Bearer [REDACTED]')
    .replace(/([?&](?:key|api_key|token|auth|secret)=)[^&\s]+/gi, '$1[REDACTED]')
    .replace(/(x-goog-api-key\s*[:=]\s*)\S+/gi, '$1[REDACTED]')
    .trim();

  if (!cleaned) return fallback;
  return cleaned.length > 420 ? `${cleaned.slice(0, 420)}…` : cleaned;
}
