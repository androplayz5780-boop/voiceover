import { Check, Download, Gauge, Loader2, Pause, Play, RotateCcw, Volume2 } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AI_91K_GUIDE_TAGGED_SCRIPT,
  BIRTH_YEAR_PROMPT_TAGGED_SCRIPT,
  CARTOON_SKILL_TAGGED_SCRIPT,
  CHAMPAK_GRAVITY_TAGGED_SCRIPT,
  DAY1_TAGGED_SCRIPT,
  DAY1_TEMPLATE_TAGGED_SCRIPT,
  DAY2_TAGGED_SCRIPT,
  DAY3_TAGGED_SCRIPT,
  DAY4_TAGGED_SCRIPT,
  DAY5_CHAI_TAGGED_SCRIPT,
  DAY6_TAGGED_SCRIPT,
  DAY7_TAGGED_SCRIPT,
  DAY8_TAGGED_SCRIPT,
  DAY9_TAGGED_SCRIPT,
  DAY10_STAKES_TAGGED_SCRIPT,
  DAY14_NIKUBAMAN_TAGGED_SCRIPT,
  DEKISUGI_TAGGED_SCRIPT,
  DEFAULT_TAGGED_SCRIPT,
  EARNINGS_2147_TAGGED_SCRIPT,
  GUIDE_19_STEPS_TAGGED_SCRIPT,
  HOOKS_100_TAGGED_SCRIPT,
  PAPA_BLINKIT_TAGGED_SCRIPT,
  PAPA_REDBULL_ORDER_TAGGED_SCRIPT,
  PEHLI_VIDEO_4_STEPS_TAGGED_SCRIPT,
  PHONE_DAY1_TAGGED_SCRIPT,
  PIRATE_TREASURE_TAGGED_SCRIPT,
  REEL_96K_STEPS_TAGGED_SCRIPT,
  REFERENCE_SAMPLES,
  SKILL_REEL_TAGGED_SCRIPT,
  SKILL_V2_TAGGED_SCRIPT,
  WINDSOR_IG_ANALYTICS_TAGGED_SCRIPT,
} from '../data/portfolioData';
import { formatTimecode } from '../utils/studioAudio';

interface ParsedBeat {
  id: number;
  cue: string;
  speaker?: string | null;
  text: string;
  isPause: boolean;
  lineIndex?: number;
  primaryTag?: string | null;
}

const VOICE_OPTIONS = [
  { id: 'ZaidClearConfident', label: 'Zaid V4 · Clear, Confident & Emotional (New)' },
  { id: 'Charon', label: 'Charon · Day 3 Match (Warm Chest Tone)' },
  { id: 'Fenrir', label: 'Fenrir · Deeper Energetic Baritone' },
  { id: 'Puck', label: 'Puck · Youthful Upbeat Creator' },
  { id: 'Zephyr', label: 'Zephyr · Smooth Conversational' },
  { id: 'Kore', label: 'Kore · Clear Studio Narrator' },
] as const;

const STYLE_PRESETS = [
  {
    id: 'pirate-captain',
    label: 'Pirate Captain · Khazana Adventure Tone',
    prompt:
      'Theatrical, gravelly, booming Indian pirate captain (Kaptaan) voice—bold raspy buccaneer swagger, playful mischievous sea-captain cadence, dramatic treasure-hunt suspense on "Ahoy!", "khazane ka naksha", and "dhadaam!", while keeping Hinglish pronunciation crystal clear.',
  },
  {
    id: 'hinglish-reel-11x',
    label: '19y Hinglish Reel Narrator (1.1x Punchy)',
    prompt:
      'Casual, warm 19-year-old Indian Hinglish reel narrator—never like a news anchor. Fast, loud, rising hook energy with zero slow start, crisp emotional tag shifts, warm slower thank-you lines, excited clear CTAs, and short 0.3–0.5s pauses.',
  },
  {
    id: 'clear-confident',
    label: 'Clear, Confident & Emotional (V3 + Day 4)',
    prompt:
      'Speak with crystal-clear diction, confident creator energy, crisp step and number punches, bright upbeat hooks, and deep heartfelt warmth on gratitude lines.',
  },
  {
    id: 'day3-reference',
    label: 'Day 3 Sample Match (Accent & Cadence)',
    prompt:
      'Match the Day 3 update speaking style: punchy North Indian Hinglish opener, dramatic suspense micro-pauses before numbers, playful challenge energy, and warm earnest gratitude.',
  },
  {
    id: 'reel-hook',
    label: 'High-Retention Reel Hook',
    prompt:
      'Punchy, fast-paced Instagram Reels delivery with crisp pauses before key numbers and genuine youthful excitement.',
  },
  {
    id: 'honest-doc',
    label: 'Honest Storytelling',
    prompt:
      'Grounded, sincere 19-year-old male voice balancing vulnerability, determination, and warm gratitude.',
  },
] as const;

const QUICK_TAGS = [
  '[excited]',
  '[sad]',
  '[sighs]',
  '[soft]',
  '[serious]',
  '[hopeful]',
  '[short pause]',
  '[warm]',
  '[deep]',
] as const;

const KNOWN_DELIVERY_TAGS = new Set([
  'excited',
  'energetic',
  'short pause',
  'pause',
  'long pause',
  'beat',
  'curious',
  'conversational',
  'serious',
  'determined',
  'emphasis',
  'warm',
  'encouraging',
  'confident',
  'sad',
  'sighs',
  'soft',
  'softer',
  'hopeful',
  'calm',
  'slow',
  'slower',
  'normal pace',
  'building',
  'light laugh',
  'sincere',
  'playful',
  'a little playful',
  'upbeat',
  'deep',
  'deep voice',
  'papa',
]);

function isSectionHeaderTag(inner: string): boolean {
  return /^(?:STAKES|BIG QUESTION|HEAD FAKE|RE-HOOK\s*\d*|HOOK|INTRO|BODY|OUTRO|CTA|CLOSER|SETUP|PAYOFF)$/i.test(
    inner.trim()
  );
}

function isKnownTagList(inner: string): boolean {
  const parts = inner
    .split(/,|\bthen\b|\band\b/i)
    .map((p) =>
      p
        .trim()
        .toLowerCase()
        .replace(/^(a little|very|slightly|super|really)\s+/i, '')
    )
    .filter(Boolean);
  return parts.length > 0 && parts.every((p) => KNOWN_DELIVERY_TAGS.has(p));
}

function normalizeUiSpeakerName(raw: string): string {
  const trimmed = raw.trim();
  if (/^(champak\s+chacha|chacha)$/i.test(trimmed)) {
    return 'Champak Chacha';
  }
  return trimmed
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

const DEFAULT_PLACEHOLDERS: Record<string, string> = {
  TARGET: '₹10000',
  SCOOTY: 'scooty',
  PRICE: '₹20000',
  'FIRST MILESTONE': '₹1000',
  TOTAL: '₹626',
  TODAY: '₹583',
  Name: 'Ayush',
  AMOUNT: '₹100',
};

const TEMPO_PRESETS = [
  { value: 0.9, label: '0.9x', name: 'Calm' },
  { value: 1.0, label: '1.0x', name: 'Natural' },
  { value: 1.1, label: '1.1x', name: 'Punchy' },
  { value: 1.25, label: '1.25x', name: 'Fast' },
] as const;

const EMOTION_TONE_OPTIONS = [
  { id: 'auto', label: 'Auto (Tags)', scriptTag: null },
  { id: 'emotional', label: 'Emotional', scriptTag: 'soft' },
  { id: 'excited', label: 'Excited', scriptTag: 'excited' },
  { id: 'calm', label: 'Calm', scriptTag: 'calm' },
  { id: 'serious', label: 'Serious', scriptTag: 'serious' },
  { id: 'playful', label: 'Playful', scriptTag: 'playful' },
  { id: 'curious', label: 'Curious', scriptTag: 'curious' },
  { id: 'confident', label: 'Confident', scriptTag: 'confident' },
  { id: 'sad', label: 'Sad', scriptTag: 'sad' },
] as const;

const EMOTION_INTENSITY_OPTIONS = [
  { id: 'subtle', label: 'Subtle' },
  { id: 'balanced', label: 'Balanced' },
  { id: 'expressive', label: 'Expressive' },
] as const;

const BEAT_EMOTION_TAGS = [
  'excited',
  'curious',
  'serious',
  'soft',
  'warm',
  'playful',
  'confident',
  'sad',
  'hopeful',
  'calm',
  'sighs',
  'deep',
] as const;

function isPauseOnlyTag(tag: string): boolean {
  return /^(short\s+|long\s+)?(pause|beat)$/i.test(tag.trim());
}

function replaceLineEmotionTag(line: string, newTag: string): string {
  const trimmed = line.trim();
  if (!trimmed) return line;
  if (/^\[(short\s+|long\s+)?(pause|beat)\]$/i.test(trimmed)) return line;
  if (/^\([^)]+\)$/.test(trimmed)) return line;
  if (/^End\s+text\s*:/i.test(trimmed)) return line;
  if (
    /^.+\(\s*~?\d+\s*(?:sec|s|min)\s*\)$/i.test(trimmed) ||
    /^\[(?:STAKES|BIG QUESTION|HEAD FAKE|RE-HOOK\s*\d*|HOOK|INTRO|BODY|OUTRO|CTA|CLOSER|SETUP|PAYOFF)\]$/i.test(
      trimmed
    ) ||
    /^[A-Z][A-Z0-9\s-]{1,40}\([^)]*(?:sec|s|min)\)$/i.test(trimmed) ||
    /^(?:STAKES|BIG QUESTION|HEAD FAKE|RE-HOOK\s*\d*|HOOK|INTRO|BODY|OUTRO|CTA|CLOSER|SETUP|PAYOFF)\b(?:\s*\([^)]*\))?:?$/i.test(
      trimmed
    )
  ) {
    return line;
  }

  const leadingWs = line.match(/^\s*/)?.[0] ?? '';
  const speakerPrefixMatch =
    trimmed.match(
      /^(Papa|Dad|Father|Mom|Mummy|Champak\s+Chacha|Chacha|Chachi|Dada|Dadi|Nana|Nani|Raju|Teacher|Masterji|Dost|Bhai|Tum|Me|Zaid|Main|Narrator|Host|Guest|Person\s*\d+|Speaker\s*\d+)\s*:\s*(.+)$/i
    ) || trimmed.match(/^([A-Z][a-z]{1,14}(?:\s+[A-Z][a-z]{1,14})?)\s*:\s*(\[.+\].*)$/);

  const speakerPart = speakerPrefixMatch ? `${speakerPrefixMatch[1]}: ` : '';
  let body = (speakerPrefixMatch ? speakerPrefixMatch[2] : trimmed).trim();

  const preservedPauseTags: string[] = [];
  while (true) {
    const m = body.match(/^\[([^\]]+)\]\s*(.*)$/);
    if (!m || !isKnownTagList(m[1])) break;
    if (isPauseOnlyTag(m[1])) {
      preservedPauseTags.push(`[${m[1].trim()}]`);
    }
    body = m[2].trim();
  }

  if (!body) return line;
  const tagPrefix = [...preservedPauseTags, `[${newTag}]`].join(' ');
  return `${leadingWs}${speakerPart}${tagPrefix} ${body}`;
}

function parseScriptBeats(raw: string): ParsedBeat[] {
  const lines = raw.split(/\r?\n/);
  const beats: ParsedBeat[] = [];
  let idx = 0;
  let pendingCue: string | null = null;
  let pendingPapaQuote = false;

  for (let lineIndex = 0; lineIndex < lines.length; lineIndex++) {
    const rawLine = lines[lineIndex];
    const trimmed = rawLine.trim();
    if (!trimmed) continue;

    if (/^\[(short\s+|long\s+)?(pause|beat)\]$/i.test(trimmed)) {
      beats.push({
        id: idx++,
        cue: /^\[long pause\]$/i.test(trimmed)
          ? 'Long Pause'
          : /^\[beat\]$/i.test(trimmed)
          ? 'Beat'
          : /^\[short pause\]$/i.test(trimmed)
          ? 'Short Pause'
          : 'Pause',
        text: '0.4s breath beat',
        isPause: true,
      });
      continue;
    }

    if (/^\([^)]+\)$/.test(trimmed)) {
      beats.push({
        id: idx++,
        cue: 'Visual / Clip Cue',
        text: trimmed.slice(1, -1).trim(),
        isPause: false,
      });
      continue;
    }

    if (
      /^.+\(\s*~?\d+\s*(?:sec|s|min)\s*\)$/i.test(trimmed) ||
      /^\[(?:STAKES|BIG QUESTION|HEAD FAKE|RE-HOOK\s*\d*|HOOK|INTRO|BODY|OUTRO|CTA|CLOSER|SETUP|PAYOFF)\]$/i.test(
        trimmed
      ) ||
      /^[A-Z][A-Z0-9\s-]{1,40}\([^)]*(?:sec|s|min)\)$/i.test(trimmed) ||
      /^(?:STAKES|BIG QUESTION|HEAD FAKE|RE-HOOK\s*\d*|HOOK|INTRO|BODY|OUTRO|CTA|CLOSER|SETUP|PAYOFF)\b(?:\s*\([^)]*\))?:?$/i.test(
        trimmed
      )
    ) {
      beats.push({
        id: idx++,
        cue: 'Section Beat',
        text: trimmed.replace(/^\[|\]$/g, ''),
        isPause: true,
      });
      continue;
    }

    const endTextMatch = trimmed.match(/^End\s+text\s*:\s*(.+)$/i);
    if (endTextMatch) {
      beats.push({
        id: idx++,
        cue: 'End Text CTA',
        speaker: null,
        text: endTextMatch[1].trim(),
        isPause: false,
      });
      continue;
    }

    const speakerPrefixMatch =
      trimmed.match(
        /^(Papa|Dad|Father|Mom|Mummy|Champak\s+Chacha|Chacha|Chachi|Dada|Dadi|Nana|Nani|Raju|Teacher|Masterji|Dost|Bhai|Tum|Me|Zaid|Main|Narrator|Host|Guest|Person\s*\d+|Speaker\s*\d+)\s*:\s*(.+)$/i
      ) || trimmed.match(/^([A-Z][a-z]{1,14}(?:\s+[A-Z][a-z]{1,14})?)\s*:\s*(\[.+\].*)$/);

    const rawSpeaker = speakerPrefixMatch?.[1]?.trim() ?? null;
    const speakerName = rawSpeaker ? normalizeUiSpeakerName(rawSpeaker) : null;
    const contentWithoutSpeaker = (speakerPrefixMatch?.[2] ?? trimmed).trim();

    const normalized = contentWithoutSpeaker.replace(
      /^([a-zA-Z, ]+)\]\s*/,
      (full, tagName: string) => (isKnownTagList(tagName) ? `[${tagName.trim()}] ` : full)
    );

    const peeledTags: string[] = [];
    let bodyText = normalized;
    while (true) {
      const m = bodyText.match(/^\[([^\]]+)\]\s*(.*)$/);
      if (!m || !isKnownTagList(m[1])) break;
      peeledTags.push(m[1].trim());
      bodyText = m[2].trim();
    }
    const cueLabel: string =
      peeledTags.length > 0 ? peeledTags.join(' · ') : pendingCue || 'Delivery';
    const primaryEmotionTag =
      [...peeledTags].reverse().find((t) => !isPauseOnlyTag(t))?.toLowerCase() ?? null;

    if (peeledTags.length > 0 && !bodyText) {
      pendingCue = cueLabel;
      continue;
    }

    pendingCue = null;

    const inlinePapaQuoteMatch =
      !speakerName &&
      bodyText.match(
        /^((?:Phir\s+)?(?:Papa|Dad|Father)\s+ne\s+(?:puchha|pucha|kaha|bola|puchh\s+liya|kaha\s+ki)[^"“”]*?)([“"][^"“”]+[”"])\s*(.*)$/i
      );

    if (inlinePapaQuoteMatch) {
      const leadIn = inlinePapaQuoteMatch[1].trim();
      const quotedSpeech = inlinePapaQuoteMatch[2].trim();
      const trailing = inlinePapaQuoteMatch[3]?.trim();

      if (leadIn) {
        beats.push({
          id: idx++,
          cue: `Zaid · ${cueLabel}`,
          speaker: 'Zaid',
          text: leadIn,
          isPause: false,
        });
      }
      beats.push({
        id: idx++,
        cue: `Papa (Deep) · ${cueLabel}`,
        speaker: 'Papa',
        text: quotedSpeech,
        isPause: false,
      });
      if (trailing) {
        beats.push({
          id: idx++,
          cue: `Zaid · ${cueLabel}`,
          speaker: 'Zaid',
          text: trailing,
          isPause: false,
        });
      }
      continue;
    }

    const tagHasDeep = /\b(deep|deep voice|papa)\b/i.test(cueLabel);
    const isQuotedLine = /^[“"][^"“”]+[”"]$/.test(bodyText);
    const isCrossLinePapaQuote = !speakerName && pendingPapaQuote && isQuotedLine;
    const effectiveSpeaker =
      speakerName || (tagHasDeep || isCrossLinePapaQuote ? 'Papa' : null);

    pendingPapaQuote =
      !speakerName &&
      /(?:Papa|Dad|Father)\s+ne\s+(?:puchha|pucha|kaha|bola|puchh\s+liya)(?:\.\.\.|…|:|\s)*$/i.test(
        bodyText
      );

    beats.push({
      id: idx++,
      cue: isCrossLinePapaQuote
        ? `Papa (Deep) · ${cueLabel}`
        : effectiveSpeaker
        ? `${effectiveSpeaker} · ${cueLabel}`
        : cueLabel,
      speaker: effectiveSpeaker,
      text: bodyText,
      isPause: false,
      lineIndex,
      primaryTag: primaryEmotionTag,
    });
  }

  return beats;
}

function extractPlaceholders(raw: string): string[] {
  const found: string[] = [];
  const seen = new Set<string>();
  const matches = raw.match(/\[([^\]]+)\]/g) || [];
  for (const token of matches) {
    const inner = token.slice(1, -1).trim();
    if (!inner || /^\d[\d,.\s]*$/.test(inner)) continue;
    if (isKnownTagList(inner) || isSectionHeaderTag(inner)) continue;
    if (!seen.has(inner)) {
      seen.add(inner);
      found.push(inner);
    }
  }
  return found;
}

function resolveScriptPlaceholders(raw: string, values: Record<string, string>): string {
  return raw.replace(/\[([^\]]+)\]/g, (full, inner: string) => {
    const key = inner.trim();
    if (isKnownTagList(key) || isSectionHeaderTag(key) || /^\d[\d,.\s]*$/.test(key)) {
      return full;
    }
    const replacement = values[key]?.trim();
    return replacement ? replacement : full;
  });
}

function base64ToWavUrl(base64: string, mimeType: string): string {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mimeType || 'audio/wav' });
  return URL.createObjectURL(blob);
}

interface VoiceoverStudioSectionProps {
  loadedScript?: { text: string; version: number } | null;
}

export function VoiceoverStudioSection({ loadedScript }: VoiceoverStudioSectionProps) {
  const [script, setScript] = useState<string>(DEFAULT_TAGGED_SCRIPT);
  const [activeReferenceId, setActiveReferenceId] = useState<string>(REFERENCE_SAMPLES[0].id);
  const [placeholders, setPlaceholders] = useState<Record<string, string>>(DEFAULT_PLACEHOLDERS);
  const [voiceName, setVoiceName] = useState<string>('ZaidClearConfident');
  const [secondaryVoiceName, setSecondaryVoiceName] = useState<string>('Fenrir');
  const [styleId, setStyleId] = useState<string>('hinglish-reel-11x');
  const [emotionTone, setEmotionTone] = useState<string>('auto');
  const [emotionIntensity, setEmotionIntensity] = useState<string>('balanced');
  const [matchReferenceAccent, setMatchReferenceAccent] = useState<boolean>(true);
  const [continuousFlow, setContinuousFlow] = useState<boolean>(true);
  const [tempo, setTempo] = useState<number>(1.1);
  const [generatedTempo, setGeneratedTempo] = useState<number>(1.1);

  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [appliedStyle, setAppliedStyle] = useState<string>('');
  const [conditionedText, setConditionedText] = useState<string>('');
  const [showConditioned, setShowConditioned] = useState<boolean>(false);

  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    return () => {
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, [audioUrl]);

  useEffect(() => {
    if (loadedScript?.text) {
      setScript(loadedScript.text);
    }
  }, [loadedScript]);

  useEffect(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.playbackRate = tempo / Math.max(0.5, generatedTempo);
      if ('preservesPitch' in audio) {
        audio.preservesPitch = true;
      }
    }
  }, [tempo, generatedTempo, audioUrl]);

  const activeReference = useMemo(
    () => REFERENCE_SAMPLES.find((sample) => sample.id === activeReferenceId) || REFERENCE_SAMPLES[0],
    [activeReferenceId]
  );

  const placeholderKeys = useMemo(() => extractPlaceholders(script), [script]);
  const resolvedScript = useMemo(
    () => resolveScriptPlaceholders(script, placeholders),
    [script, placeholders]
  );

  const beats = useMemo(() => parseScriptBeats(resolvedScript), [resolvedScript]);
  const detectedSpeakers = useMemo(() => {
    const set = new Set<string>();
    for (const beat of beats) {
      if (beat.speaker) {
        set.add(beat.speaker);
      }
    }
    return Array.from(set);
  }, [beats]);
  const deepCharacterSpeaker = useMemo(
    () =>
      detectedSpeakers.find((s) =>
        /^(Papa|Dad|Father|Champak\s+Chacha|Chacha|Dada|Nana)$/i.test(s)
      ) ?? null,
    [detectedSpeakers]
  );
  const hasPapaDialogue = Boolean(deepCharacterSpeaker);
  const spokenWordCount = useMemo(() => {
    const clean = resolvedScript
      .replace(/^.+\(\s*~?\d+\s*(?:sec|s|min)\s*\)$/gim, '')
      .replace(/^\([^)]+\)$/gm, '')
      .replace(/^End\s+text\s*:\s*/gim, '')
      .replace(
        /^(Papa|Dad|Father|Mom|Mummy|Champak\s+Chacha|Chacha|Chachi|Dada|Dadi|Nana|Nani|Raju|Teacher|Masterji|Dost|Bhai|Tum|Me|Zaid|Main|Narrator|Host|Guest|Person\s*\d+|Speaker\s*\d+)\s*:\s*/gim,
        ''
      )
      .replace(/\[([^\]]+)\]/g, (_full, inner: string) =>
        /^\d[\d,.\s]*$/.test(inner.trim()) ? inner.trim() : ''
      )
      .trim();
    return clean ? clean.split(/\s+/).length : 0;
  }, [resolvedScript]);
  const estDurationSec = Math.round(
    ((spokenWordCount / 148) * 60 + beats.filter((b) => b.isPause).length * 0.7) / tempo
  );

  const activeBeatIndex = useMemo(() => {
    if (!isPlaying && currentTime === 0) return -1;
    const total = duration > 0 ? duration : Math.max(1, estDurationSec);
    const ratio = Math.min(0.999, currentTime / total);
    return Math.min(beats.length - 1, Math.floor(ratio * beats.length));
  }, [isPlaying, currentTime, duration, estDurationSec, beats.length]);

  const handleInsertTag = (tag: string) => {
    const el = textareaRef.current;
    if (!el) {
      setScript((prev) => `${prev.trimEnd()}\n\n${tag} `);
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const next = `${script.slice(0, start)}${tag} ${script.slice(end)}`;
    setScript(next);
    window.requestAnimationFrame(() => {
      el.focus();
      const cursor = start + tag.length + 1;
      el.setSelectionRange(cursor, cursor);
    });
  };

  const handleApplyToneToScript = (toneId: string) => {
    const preset = EMOTION_TONE_OPTIONS.find((t) => t.id === toneId);
    if (!preset?.scriptTag) return;
    const tag = preset.scriptTag;
    setScript((prev) =>
      prev
        .split(/\r?\n/)
        .map((line) => replaceLineEmotionTag(line, tag))
        .join('\n')
    );
  };

  const handleChangeBeatTag = (lineIndex: number, newTag: string) => {
    setScript((prev) => {
      const lines = prev.split(/\r?\n/);
      if (lineIndex < 0 || lineIndex >= lines.length) return prev;
      lines[lineIndex] = replaceLineEmotionTag(lines[lineIndex], newTag);
      return lines.join('\n');
    });
  };

  const handleGenerate = async () => {
    setErrorMsg(null);
    if (!resolvedScript.trim()) {
      setErrorMsg('Enter a script with lines to synthesize.');
      return;
    }

    setIsGenerating(true);
    try {
      const styleObj = STYLE_PRESETS.find((s) => s.id === styleId) || STYLE_PRESETS[0];
      const res = await fetch('/api/voiceover/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          script: resolvedScript,
          voiceName,
          secondaryVoiceName,
          styleDirection: styleObj.prompt,
          emotionTone,
          emotionIntensity,
          matchReferenceAccent,
          continuousFlow,
          tempo,
        }),
      });

      const rawResponse = await res.text();
      let payload: {
        audioBase64?: string;
        mimeType?: string;
        styleApplied?: string;
        conditionedText?: string;
        error?: string;
      } = {};

      try {
        payload = JSON.parse(rawResponse) as typeof payload;
      } catch {
        throw new Error(
          res.ok
            ? 'Received an unexpected response format from the voiceover server.'
            : `Voiceover request failed (HTTP ${res.status}). Please try again.`
        );
      }

      if (!res.ok || !payload.audioBase64) {
        throw new Error(payload.error || `Voice synthesis failed (HTTP ${res.status}).`);
      }

      const nextUrl = base64ToWavUrl(payload.audioBase64, payload.mimeType || 'audio/wav');
      setAudioUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return nextUrl;
      });
      setAppliedStyle(payload.styleApplied || styleObj.prompt);
      setConditionedText(payload.conditionedText || '');
      setGeneratedTempo(tempo);
      setCurrentTime(0);
      setIsPlaying(false);

      window.setTimeout(() => {
        if (audioRef.current) {
          audioRef.current.playbackRate = 1.0;
          void audioRef.current.play();
        }
      }, 60);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not synthesize voiceover.');
    } finally {
      setIsGenerating(false);
    }
  };

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio || !audioUrl) return;
    if (audio.paused) {
      audio.playbackRate = tempo / Math.max(0.5, generatedTempo);
      void audio.play();
    } else {
      audio.pause();
    }
  };

  const cycleTempo = () => {
    const currentIdx = TEMPO_PRESETS.findIndex((p) => p.value === tempo);
    const nextPreset = TEMPO_PRESETS[(currentIdx + 1) % TEMPO_PRESETS.length];
    setTempo(nextPreset.value);
  };

  return (
    <section id="studio" className="bg-[#050505]">
      <div className="mx-auto max-w-6xl px-6 pt-10 pb-16">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wide text-rose-400">
              Zaid Voiceover Studio · Reference Accent & All Voices
            </p>
            <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-zinc-50 sm:text-4xl text-balance">
              Synthesize tagged Hinglish scripts in your chosen voice and tempo
            </h1>
          </div>

          <div className="flex items-center gap-5 text-xs text-zinc-400">
            <div>
              <span className="text-zinc-500">Beats </span>
              <span className="font-mono font-medium tabular-nums text-zinc-100">
                {beats.length}
              </span>
            </div>
            <div>
              <span className="text-zinc-500">Words </span>
              <span className="font-mono font-medium tabular-nums text-zinc-100">
                {spokenWordCount}
              </span>
            </div>
            <div>
              <span className="text-zinc-500">Est. Take </span>
              <span className="font-mono font-medium tabular-nums text-rose-400">
                {formatTimecode(estDurationSec)}
              </span>
            </div>
          </div>
        </div>

        {/* Uploaded Reference Voice Sample & Accent Profile */}
        <div
          id="reference"
          className="mt-8 grid grid-cols-1 gap-6 rounded-2xl border border-zinc-800 bg-zinc-950 p-5 sm:p-6 lg:grid-cols-12 items-center"
        >
          <div className="lg:col-span-4">
            <div className="overflow-hidden rounded-xl border border-zinc-800 bg-black">
              <video
                key={activeReference.videoUrl}
                src={activeReference.videoUrl}
                controls
                playsInline
                preload="metadata"
                className="aspect-[9/16] max-h-[280px] w-full object-contain bg-black"
              />
            </div>
          </div>

          <div className="flex flex-col justify-between gap-4 lg:col-span-8">
            <div>
              <div className="flex flex-wrap items-center gap-2 pb-3">
                {REFERENCE_SAMPLES.map((sample) => {
                  const selected = sample.id === activeReference.id;
                  return (
                    <button
                      key={sample.id}
                      type="button"
                      onClick={() => setActiveReferenceId(sample.id)}
                      className={`inline-flex min-h-[32px] items-center rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        selected
                          ? 'border-rose-500/60 bg-rose-500/15 text-rose-200'
                          : 'border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:text-zinc-100'
                      }`}
                    >
                      {sample.tabLabel}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-medium text-rose-400">
                  Analyzed Voice Reference · {activeReference.durationLabel}
                </p>
                <span className="text-xs text-zinc-400">{activeReference.accentProfile}</span>
              </div>

              <h3 className="mt-1.5 font-display text-xl font-semibold text-zinc-50">
                {activeReference.title}
              </h3>

              <ul className="mt-4 grid grid-cols-1 gap-2.5 text-xs leading-relaxed text-zinc-300 sm:grid-cols-2">
                {activeReference.cadenceNotes.map((note) => (
                  <li
                    key={note}
                    className="flex items-start gap-2 rounded-lg border border-zinc-800/80 bg-zinc-900/50 px-3 py-2.5"
                  >
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" />
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-800/80 pt-4">
              <p className="text-xs text-zinc-400">
                Conditioning converts Romanized Hindi words to Devanagari phonetics while preserving English hooks and breath pauses.
              </p>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  role="switch"
                  aria-checked={continuousFlow}
                  onClick={() => setContinuousFlow((v) => !v)}
                  className={`inline-flex min-h-[38px] items-center gap-2 rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    continuousFlow
                      ? 'border-rose-500/60 bg-rose-500/15 text-rose-200'
                      : 'border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <span>
                    {continuousFlow ? 'Continuous Flow: On' : 'Continuous Flow: Off'}
                  </span>
                </button>

                <button
                  type="button"
                  role="switch"
                  aria-checked={matchReferenceAccent}
                  onClick={() => setMatchReferenceAccent((v) => !v)}
                  className={`inline-flex min-h-[38px] items-center gap-2 rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    matchReferenceAccent
                      ? 'border-rose-500/60 bg-rose-500/15 text-rose-200'
                      : 'border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <span>
                    {matchReferenceAccent
                      ? 'Accent Match: Enabled'
                      : 'Accent Match: Off'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 items-stretch">
          {/* Left: Tagged Script Editor + Controls */}
          <div className="flex flex-col justify-between rounded-2xl border border-zinc-800 bg-zinc-950 p-6 lg:col-span-7">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <label htmlFor="tagged-script-input" className="text-xs font-medium text-zinc-300">
                  Performance Script (supports bracketed delivery tags)
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setScript(BIRTH_YEAR_PROMPT_TAGGED_SCRIPT);
                      setStyleId('hinglish-reel-11x');
                      setVoiceName('ZaidClearConfident');
                    }}
                    className={`inline-flex min-h-[32px] items-center rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      script === BIRTH_YEAR_PROMPT_TAGGED_SCRIPT
                        ? 'border-rose-500/60 bg-rose-500/15 text-rose-200'
                        : 'border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:text-zinc-100'
                    }`}
                  >
                    Birth Year · ChatGPT Prompt
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setScript(EARNINGS_2147_TAGGED_SCRIPT);
                      setStyleId('hinglish-reel-11x');
                      setVoiceName('ZaidClearConfident');
                    }}
                    className={`inline-flex min-h-[32px] items-center rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      script === EARNINGS_2147_TAGGED_SCRIPT
                        ? 'border-rose-500/60 bg-rose-500/15 text-rose-200'
                        : 'border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:text-zinc-100'
                    }`}
                  >
                    ₹2,174 · Apni Kamai + Papa
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setScript(DAY14_NIKUBAMAN_TAGGED_SCRIPT);
                      setStyleId('hinglish-reel-11x');
                      setVoiceName('ZaidClearConfident');
                    }}
                    className={`inline-flex min-h-[32px] items-center rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      script === DAY14_NIKUBAMAN_TAGGED_SCRIPT
                        ? 'border-rose-500/60 bg-rose-500/15 text-rose-200'
                        : 'border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:text-zinc-100'
                    }`}
                  >
                    Day 14 · ₹27 nikubaman10
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setScript(CHAMPAK_GRAVITY_TAGGED_SCRIPT);
                      setStyleId('hinglish-reel-11x');
                      setVoiceName('ZaidClearConfident');
                    }}
                    className={`inline-flex min-h-[32px] items-center rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      script === CHAMPAK_GRAVITY_TAGGED_SCRIPT
                        ? 'border-rose-500/60 bg-rose-500/15 text-rose-200'
                        : 'border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:text-zinc-100'
                    }`}
                  >
                    Champak Chacha · Gravity Skit
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setScript(PEHLI_VIDEO_4_STEPS_TAGGED_SCRIPT);
                      setStyleId('hinglish-reel-11x');
                      setVoiceName('ZaidClearConfident');
                    }}
                    className={`inline-flex min-h-[32px] items-center rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      script === PEHLI_VIDEO_4_STEPS_TAGGED_SCRIPT
                        ? 'border-rose-500/60 bg-rose-500/15 text-rose-200'
                        : 'border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:text-zinc-100'
                    }`}
                  >
                    Pehli Video · 4 Steps Skill
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setScript(PAPA_REDBULL_ORDER_TAGGED_SCRIPT);
                      setStyleId('hinglish-reel-11x');
                      setVoiceName('ZaidClearConfident');
                    }}
                    className={`inline-flex min-h-[32px] items-center rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      script === PAPA_REDBULL_ORDER_TAGGED_SCRIPT
                        ? 'border-rose-500/60 bg-rose-500/15 text-rose-200'
                        : 'border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:text-zinc-100'
                    }`}
                  >
                    Papa Order · Redbull vs PS5
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setScript(WINDSOR_IG_ANALYTICS_TAGGED_SCRIPT);
                      setStyleId('hinglish-reel-11x');
                      setVoiceName('ZaidClearConfident');
                    }}
                    className={`inline-flex min-h-[32px] items-center rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      script === WINDSOR_IG_ANALYTICS_TAGGED_SCRIPT
                        ? 'border-rose-500/60 bg-rose-500/15 text-rose-200'
                        : 'border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:text-zinc-100'
                    }`}
                  >
                    Claude × IG · Windsor.ai
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setScript(PIRATE_TREASURE_TAGGED_SCRIPT);
                      setStyleId('pirate-captain');
                      setVoiceName('Fenrir');
                    }}
                    className={`inline-flex min-h-[32px] items-center rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      script === PIRATE_TREASURE_TAGGED_SCRIPT
                        ? 'border-rose-500/60 bg-rose-500/15 text-rose-200'
                        : 'border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:text-zinc-100'
                    }`}
                  >
                    Pirate · Khazana Naksha
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setScript(PAPA_BLINKIT_TAGGED_SCRIPT);
                      setStyleId('hinglish-reel-11x');
                      setVoiceName('ZaidClearConfident');
                    }}
                    className={`inline-flex min-h-[32px] items-center rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      script === PAPA_BLINKIT_TAGGED_SCRIPT
                        ? 'border-rose-500/60 bg-rose-500/15 text-rose-200'
                        : 'border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:text-zinc-100'
                    }`}
                  >
                    Papa &amp; Blinkit · Deep Voice
                  </button>
                  <button
                    type="button"
                    onClick={() => setScript(DAY10_STAKES_TAGGED_SCRIPT)}
                    className={`inline-flex min-h-[32px] items-center rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      script === DAY10_STAKES_TAGGED_SCRIPT
                        ? 'border-rose-500/60 bg-rose-500/15 text-rose-200'
                        : 'border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:text-zinc-100'
                    }`}
                  >
                    20 Din · ₹21 Sakharam
                  </button>
                  <button
                    type="button"
                    onClick={() => setScript(REEL_96K_STEPS_TAGGED_SCRIPT)}
                    className={`inline-flex min-h-[32px] items-center rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      script === REEL_96K_STEPS_TAGGED_SCRIPT
                        ? 'border-rose-500/60 bg-rose-500/15 text-rose-200'
                        : 'border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:text-zinc-100'
                    }`}
                  >
                    96K · 5 Steps Skill
                  </button>
                  <button
                    type="button"
                    onClick={() => setScript(DAY9_TAGGED_SCRIPT)}
                    className={`inline-flex min-h-[32px] items-center rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      script === DAY9_TAGGED_SCRIPT
                        ? 'border-rose-500/60 bg-rose-500/15 text-rose-200'
                        : 'border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:text-zinc-100'
                    }`}
                  >
                    Day 9 · Sakharam
                  </button>
                  <button
                    type="button"
                    onClick={() => setScript(HOOKS_100_TAGGED_SCRIPT)}
                    className={`inline-flex min-h-[32px] items-center rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      script === HOOKS_100_TAGGED_SCRIPT
                        ? 'border-rose-500/60 bg-rose-500/15 text-rose-200'
                        : 'border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:text-zinc-100'
                    }`}
                  >
                    100 Hooks · Pehli Line
                  </button>
                  <button
                    type="button"
                    onClick={() => setScript(CARTOON_SKILL_TAGGED_SCRIPT)}
                    className={`inline-flex min-h-[32px] items-center rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      script === CARTOON_SKILL_TAGGED_SCRIPT
                        ? 'border-rose-500/60 bg-rose-500/15 text-rose-200'
                        : 'border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:text-zinc-100'
                    }`}
                  >
                    Cartoon Story Skill
                  </button>
                  <button
                    type="button"
                    onClick={() => setScript(DAY8_TAGGED_SCRIPT)}
                    className={`inline-flex min-h-[32px] items-center rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      script === DAY8_TAGGED_SCRIPT
                        ? 'border-rose-500/60 bg-rose-500/15 text-rose-200'
                        : 'border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:text-zinc-100'
                    }`}
                  >
                    Day 8 · ₹17 Scooty Poll
                  </button>
                  <button
                    type="button"
                    onClick={() => setScript(DEKISUGI_TAGGED_SCRIPT)}
                    className={`inline-flex min-h-[32px] items-center rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      script === DEKISUGI_TAGGED_SCRIPT
                        ? 'border-rose-500/60 bg-rose-500/15 text-rose-200'
                        : 'border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:text-zinc-100'
                    }`}
                  >
                    Dekisugi Story
                  </button>
                  <button
                    type="button"
                    onClick={() => setScript(AI_91K_GUIDE_TAGGED_SCRIPT)}
                    className={`inline-flex min-h-[32px] items-center rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      script === AI_91K_GUIDE_TAGGED_SCRIPT
                        ? 'border-rose-500/60 bg-rose-500/15 text-rose-200'
                        : 'border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:text-zinc-100'
                    }`}
                  >
                    91K AI Guide
                  </button>
                  <button
                    type="button"
                    onClick={() => setScript(DAY7_TAGGED_SCRIPT)}
                    className={`inline-flex min-h-[32px] items-center rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      script === DAY7_TAGGED_SCRIPT
                        ? 'border-rose-500/60 bg-rose-500/15 text-rose-200'
                        : 'border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:text-zinc-100'
                    }`}
                  >
                    Day 7 · ₹14 Boond
                  </button>
                  <button
                    type="button"
                    onClick={() => setScript(DAY6_TAGGED_SCRIPT)}
                    className={`inline-flex min-h-[32px] items-center rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      script === DAY6_TAGGED_SCRIPT
                        ? 'border-rose-500/60 bg-rose-500/15 text-rose-200'
                        : 'border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:text-zinc-100'
                    }`}
                  >
                    Day 6 · ₹6 → ₹13
                  </button>
                  <button
                    type="button"
                    onClick={() => setScript(GUIDE_19_STEPS_TAGGED_SCRIPT)}
                    className={`inline-flex min-h-[32px] items-center rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      script === GUIDE_19_STEPS_TAGGED_SCRIPT
                        ? 'border-rose-500/60 bg-rose-500/15 text-rose-200'
                        : 'border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:text-zinc-100'
                    }`}
                  >
                    AI Reel Guide
                  </button>
                  <button
                    type="button"
                    onClick={() => setScript(DAY5_CHAI_TAGGED_SCRIPT)}
                    className={`inline-flex min-h-[32px] items-center rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      script === DAY5_CHAI_TAGGED_SCRIPT
                        ? 'border-rose-500/60 bg-rose-500/15 text-rose-200'
                        : 'border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:text-zinc-100'
                    }`}
                  >
                    Day 5 · ₹6 Chai
                  </button>
                  <button
                    type="button"
                    onClick={() => setScript(PHONE_DAY1_TAGGED_SCRIPT)}
                    className={`inline-flex min-h-[32px] items-center rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      script === PHONE_DAY1_TAGGED_SCRIPT
                        ? 'border-rose-500/60 bg-rose-500/15 text-rose-200'
                        : 'border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:text-zinc-100'
                    }`}
                  >
                    Day 1 · Phone
                  </button>
                  <button
                    type="button"
                    onClick={() => setScript(DAY1_TEMPLATE_TAGGED_SCRIPT)}
                    className={`inline-flex min-h-[32px] items-center rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      script === DAY1_TEMPLATE_TAGGED_SCRIPT
                        ? 'border-rose-500/60 bg-rose-500/15 text-rose-200'
                        : 'border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:text-zinc-100'
                    }`}
                  >
                    Day 1 · Template
                  </button>
                  <button
                    type="button"
                    onClick={() => setScript(DAY4_TAGGED_SCRIPT)}
                    className={`inline-flex min-h-[32px] items-center rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      script === DAY4_TAGGED_SCRIPT
                        ? 'border-rose-500/60 bg-rose-500/15 text-rose-200'
                        : 'border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:text-zinc-100'
                    }`}
                  >
                    Day 4 · Celebration
                  </button>
                  <button
                    type="button"
                    onClick={() => setScript(SKILL_V2_TAGGED_SCRIPT)}
                    className={`inline-flex min-h-[32px] items-center rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      script === SKILL_V2_TAGGED_SCRIPT
                        ? 'border-rose-500/60 bg-rose-500/15 text-rose-200'
                        : 'border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:text-zinc-100'
                    }`}
                  >
                    4-Step Guide
                  </button>
                  <button
                    type="button"
                    onClick={() => setScript(DAY3_TAGGED_SCRIPT)}
                    className={`inline-flex min-h-[32px] items-center rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      script === DAY3_TAGGED_SCRIPT
                        ? 'border-rose-500/60 bg-rose-500/15 text-rose-200'
                        : 'border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:text-zinc-100'
                    }`}
                  >
                    Day 3 · Honest Pivot
                  </button>
                  <button
                    type="button"
                    onClick={() => setScript(SKILL_REEL_TAGGED_SCRIPT)}
                    className={`inline-flex min-h-[32px] items-center rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      script === SKILL_REEL_TAGGED_SCRIPT
                        ? 'border-rose-500/60 bg-rose-500/15 text-rose-200'
                        : 'border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:text-zinc-100'
                    }`}
                  >
                    Skill Tutorial
                  </button>
                  <button
                    type="button"
                    onClick={() => setScript(DAY2_TAGGED_SCRIPT)}
                    className={`inline-flex min-h-[32px] items-center rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      script === DAY2_TAGGED_SCRIPT
                        ? 'border-rose-500/60 bg-rose-500/15 text-rose-200'
                        : 'border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:text-zinc-100'
                    }`}
                  >
                    Day 2 · #WheelBeforeNewYear
                  </button>
                  <button
                    type="button"
                    onClick={() => setScript(DAY1_TAGGED_SCRIPT)}
                    className={`inline-flex min-h-[32px] items-center rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      script === DAY1_TAGGED_SCRIPT
                        ? 'border-rose-500/60 bg-rose-500/15 text-rose-200'
                        : 'border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:text-zinc-100'
                    }`}
                  >
                    Day 1 · Launch
                  </button>
                  <button
                    type="button"
                    onClick={() => setScript(DEFAULT_TAGGED_SCRIPT)}
                    aria-label="Reset script to default"
                    className="inline-flex min-h-[32px] items-center gap-1 text-xs font-medium text-zinc-400 transition-colors hover:text-zinc-100 whitespace-nowrap cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset
                  </button>
                </div>
              </div>

              {/* Quick Delivery Tag Inserts */}
              <div className="mt-3 flex flex-wrap gap-1.5">
                {QUICK_TAGS.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => handleInsertTag(tag)}
                    className="min-h-[32px] rounded-md border border-zinc-800 bg-zinc-900/70 px-2.5 py-1 font-mono text-[11px] text-zinc-300 transition-colors hover:border-zinc-600 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {tag}
                  </button>
                ))}
              </div>

              <textarea
                ref={textareaRef}
                id="tagged-script-input"
                rows={12}
                value={script}
                onChange={(e) => setScript(e.target.value)}
                className="mt-4 w-full rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 font-sans text-sm leading-relaxed text-zinc-100 placeholder:text-zinc-600 focus:border-rose-500 focus:outline-none"
                placeholder="Paste your voiceover script with [excited], [short pause], [warm] cues..."
              />

              {placeholderKeys.length > 0 && (
                <div className="mt-4 rounded-xl border border-zinc-800/90 bg-zinc-900/40 p-3.5">
                  <div className="text-xs font-medium text-zinc-300">
                    Fill Dynamic Script Placeholders
                  </div>
                  <div className="mt-2.5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {placeholderKeys.map((key) => (
                      <div key={key}>
                        <label
                          htmlFor={`ph-${key}`}
                          className="block font-mono text-[11px] text-zinc-400"
                        >
                          [{key}]
                        </label>
                        <input
                          id={`ph-${key}`}
                          type="text"
                          value={placeholders[key] ?? ''}
                          onChange={(e) =>
                            setPlaceholders((prev) => ({ ...prev, [key]: e.target.value }))
                          }
                          placeholder={key}
                          className="mt-1 min-h-[36px] w-full rounded-lg border border-zinc-800 bg-zinc-950 px-2.5 text-xs text-zinc-100 placeholder:text-zinc-600 focus:border-rose-500 focus:outline-none"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Synthesis Controls */}
            <div className="mt-6 space-y-4 border-t border-zinc-800/80 pt-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="voice-select" className="block text-xs font-medium text-zinc-400">
                    Voice Model Preset
                  </label>
                  <select
                    id="voice-select"
                    value={voiceName}
                    onChange={(e) => setVoiceName(e.target.value)}
                    className="mt-1.5 min-h-[42px] w-full rounded-lg border border-zinc-800 bg-zinc-900/80 px-3 text-xs font-medium text-zinc-100 focus:border-rose-500 focus:outline-none"
                  >
                    {VOICE_OPTIONS.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="style-select" className="block text-xs font-medium text-zinc-400">
                    Delivery Style
                  </label>
                  <select
                    id="style-select"
                    value={styleId}
                    onChange={(e) => setStyleId(e.target.value)}
                    className="mt-1.5 min-h-[42px] w-full rounded-lg border border-zinc-800 bg-zinc-900/80 px-3 text-xs font-medium text-zinc-100 focus:border-rose-500 focus:outline-none"
                  >
                    {STYLE_PRESETS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Script Emotion & Tone Changer */}
              <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-3.5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-medium text-zinc-200">
                    Script Emotion &amp; Tone
                  </span>
                  {emotionTone !== 'auto' && (
                    <button
                      type="button"
                      onClick={() => handleApplyToneToScript(emotionTone)}
                      className="text-[11px] font-medium text-rose-400 hover:text-rose-300 cursor-pointer"
                    >
                      Sync tags to script
                    </button>
                  )}
                </div>

                <div
                  role="group"
                  aria-label="Select overall emotion tone for the script"
                  className="grid grid-cols-3 gap-1.5"
                >
                  {EMOTION_TONE_OPTIONS.map((option) => {
                    const active = emotionTone === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => setEmotionTone(option.id)}
                        className={`min-h-[34px] rounded-lg border px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                          active
                            ? 'border-rose-500/70 bg-rose-500/15 text-rose-200'
                            : 'border-zinc-800 bg-zinc-950/70 text-zinc-300 hover:border-zinc-700 hover:text-white'
                        }`}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between gap-3 pt-1">
                  <span className="text-[11px] font-medium text-zinc-400">Intensity</span>
                  <div
                    role="group"
                    aria-label="Select emotion intensity"
                    className="grid grid-cols-3 gap-1.5 w-full max-w-[260px]"
                  >
                    {EMOTION_INTENSITY_OPTIONS.map((opt) => {
                      const active = emotionIntensity === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setEmotionIntensity(opt.id)}
                          className={`min-h-[30px] rounded-md border px-2 text-[11px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                            active
                              ? 'border-rose-500/70 bg-rose-500/15 text-rose-200'
                              : 'border-zinc-800 bg-zinc-950/70 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {(detectedSpeakers.length > 1 || hasPapaDialogue) && (
                <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-3.5">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <label
                        htmlFor="co-speaker-voice-select"
                        className="block text-xs font-medium text-zinc-200"
                      >
                        Co-Speaker Voice (
                        {deepCharacterSpeaker
                          ? `${deepCharacterSpeaker} · Character Voice Active`
                          : 'Person 2'}
                        )
                      </label>
                      <p className="mt-0.5 text-[11px] text-zinc-400">
                        Multi-speaker synthesis routes your selected voice for{' '}
                        {detectedSpeakers[0] || 'your narration'} and a deeper expressive voice for{' '}
                        {deepCharacterSpeaker || 'the co-speaker'}.
                      </p>
                    </div>
                    <select
                      id="co-speaker-voice-select"
                      value={secondaryVoiceName}
                      onChange={(e) => setSecondaryVoiceName(e.target.value)}
                      className="min-h-[38px] rounded-lg border border-zinc-800 bg-zinc-950 px-3 text-xs font-medium text-zinc-100 focus:border-rose-500 focus:outline-none shrink-0"
                    >
                      <option value="Fenrir">Fenrir · Deep Mature Baritone (Papa Default)</option>
                      <option value="Charon">Charon · Warm Deep Chest Tone</option>
                      <option value="Orus">Orus · Grounded Authority</option>
                      <option value="Kore">Kore · Clear Co-Speaker</option>
                    </select>
                  </div>
                </div>
              )}

              {/* Delivery Tempo Control Buttons */}
              <div>
                <span className="block text-xs font-medium text-zinc-400">Delivery Tempo</span>
                <div
                  role="group"
                  aria-label="Select voiceover delivery tempo"
                  className="mt-1.5 grid grid-cols-4 gap-2"
                >
                  {TEMPO_PRESETS.map((preset) => {
                    const active = tempo === preset.value;
                    return (
                      <button
                        key={preset.value}
                        type="button"
                        onClick={() => setTempo(preset.value)}
                        className={`min-h-[40px] rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'border-rose-500/70 bg-rose-500/15 text-rose-200'
                            : 'border-zinc-800 bg-zinc-900/70 text-zinc-300 hover:border-zinc-700 hover:text-white'
                        }`}
                      >
                        <span className="font-mono tabular-nums">{preset.label}</span>
                        <span className="hidden sm:inline"> · {preset.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200"
                >
                  {errorMsg}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4">
                <span className="text-xs text-zinc-400">
                  Generates 44.1 kHz studio WAV · all pauses under 0.5s · 10% faster punchy pace.
                </span>

                <button
                  type="button"
                  disabled={isGenerating || spokenWordCount === 0}
                  onClick={handleGenerate}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-rose-600 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Synthesizing Voiceover...
                    </>
                  ) : (
                    <>
                      <Volume2 className="h-4 w-4" />
                      {audioUrl ? 'Re-record Matched Voiceover' : 'Generate Matched Voiceover'}
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Right: Live Master Player + Parsed Cue Breakdown */}
          <div className="flex flex-col justify-between rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between gap-3 border-b border-zinc-800 pb-4">
                <div>
                  <p className="text-xs font-medium text-rose-400">Master Take Monitor</p>
                  <h3 className="mt-1 font-display text-lg font-semibold text-zinc-50">
                    Parsed Emotional Beat Sheet
                  </h3>
                </div>
                <span className="font-mono text-xs tabular-nums text-zinc-400">
                  {audioUrl ? `${formatTimecode(currentTime)} / ${formatTimecode(duration)}` : 'Ready'}
                </span>
              </div>

              {/* Synthesized Audio Player Card */}
              <div className="mt-4 rounded-xl border border-zinc-800 bg-zinc-950 p-4">
                <audio
                  ref={audioRef}
                  src={audioUrl || undefined}
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                  onEnded={() => {
                    setIsPlaying(false);
                    setCurrentTime(0);
                  }}
                  onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                  onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
                />

                {audioUrl ? (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={togglePlay}
                          className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-500 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {isPlaying ? (
                            <>
                              <Pause className="h-3.5 w-3.5 fill-current" />
                              Pause Take
                            </>
                          ) : (
                            <>
                              <Play className="h-3.5 w-3.5 fill-current" />
                              Play Take
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={cycleTempo}
                          aria-label={`Change playback tempo, currently ${tempo}x`}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-zinc-500 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Gauge className="h-3.5 w-3.5 text-rose-400" />
                          <span className="font-mono tabular-nums">{tempo}x</span>
                        </button>
                      </div>

                      <a
                        href={audioUrl}
                        download="zaid_19y_voiceover_take.wav"
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-xs font-medium text-zinc-200 hover:border-zinc-500 hover:text-white whitespace-nowrap shrink-0"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Download WAV
                      </a>
                    </div>

                    <input
                      type="range"
                      min={0}
                      max={duration || 1}
                      step={0.1}
                      value={currentTime}
                      aria-label="Seek synthesized voiceover take"
                      onChange={(e) => {
                        const next = parseFloat(e.target.value);
                        setCurrentTime(next);
                        if (audioRef.current) {
                          audioRef.current.currentTime = next;
                        }
                      }}
                      className="h-1.5 w-full accent-rose-500 cursor-pointer"
                    />

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      {appliedStyle && (
                        <span className="text-[11px] text-zinc-400 truncate max-w-[280px]">
                          Tone:{' '}
                          {EMOTION_TONE_OPTIONS.find((t) => t.id === emotionTone)?.label || 'Auto'} ·{' '}
                          {EMOTION_INTENSITY_OPTIONS.find((i) => i.id === emotionIntensity)?.label ||
                            'Balanced'}
                        </span>
                      )}
                      {conditionedText && (
                        <button
                          type="button"
                          onClick={() => setShowConditioned((v) => !v)}
                          className="text-[11px] font-medium text-rose-400 hover:text-rose-300 cursor-pointer"
                        >
                          {showConditioned ? 'Hide Phonetic Script' : 'View Phonetic Script'}
                        </button>
                      )}
                    </div>

                    {showConditioned && conditionedText && (
                      <pre className="max-h-32 overflow-y-auto whitespace-pre-wrap rounded-lg border border-zinc-800 bg-zinc-900/70 p-2.5 text-[11px] leading-relaxed text-zinc-300">
                        {conditionedText}
                      </pre>
                    )}
                  </div>
                ) : (
                  <p className="text-xs leading-relaxed text-zinc-400">
                    Listen to your Day 4 & V3 reference reels above, then click{' '}
                    <strong className="text-zinc-200">Generate Matched Voiceover</strong> to synthesize this script in your chosen voice and tempo.
                  </p>
                )}
              </div>

              {/* Scrollable Beat Sheet */}
              <div className="mt-4 max-h-[340px] space-y-2.5 overflow-y-auto pr-1">
                {beats.map((beat, idx) => {
                  const isActive = idx === activeBeatIndex;
                  return (
                    <div
                      key={beat.id}
                      className={`rounded-lg border px-3.5 py-2.5 transition-colors ${
                        isActive
                          ? 'border-rose-500/60 bg-zinc-950'
                          : 'border-zinc-800/70 bg-zinc-950/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span
                          className={`font-medium capitalize ${
                            beat.isPause
                              ? 'text-zinc-500'
                              : isActive
                              ? 'text-rose-400'
                              : 'text-rose-400/90'
                          }`}
                        >
                          {beat.cue}
                        </span>
                        <div className="flex items-center gap-2 shrink-0">
                          {!beat.isPause && beat.lineIndex !== undefined && (
                            <select
                              aria-label={`Change emotion for line ${idx + 1}`}
                              value={
                                beat.primaryTag &&
                                BEAT_EMOTION_TAGS.includes(
                                  beat.primaryTag as (typeof BEAT_EMOTION_TAGS)[number]
                                )
                                  ? beat.primaryTag
                                  : ''
                              }
                              onChange={(e) => {
                                if (e.target.value && beat.lineIndex !== undefined) {
                                  handleChangeBeatTag(beat.lineIndex, e.target.value);
                                }
                              }}
                              className="rounded border border-zinc-800 bg-zinc-900 px-1.5 py-0.5 text-[10px] font-medium capitalize text-zinc-300 focus:border-rose-500 focus:outline-none cursor-pointer"
                            >
                              <option value="">{beat.primaryTag || 'tone'}</option>
                              {BEAT_EMOTION_TAGS.map((tag) => (
                                <option key={tag} value={tag}>
                                  {tag}
                                </option>
                              ))}
                            </select>
                          )}
                          <span className="font-mono tabular-nums text-zinc-500">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                        </div>
                      </div>
                      {!beat.isPause && (
                        <p
                          className={`mt-1 text-xs leading-relaxed ${
                            isActive ? 'text-zinc-50 font-medium' : 'text-zinc-300'
                          }`}
                        >
                          {beat.text}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
