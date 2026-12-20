import crypto from 'node:crypto';
import dns from 'node:dns/promises';
import net from 'node:net';
import path from 'node:path';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import type { Request, Response } from 'express';
import { z } from 'zod';
import {
  ALLOWED_STUDIO_VOICES,
  CAPTION_STYLE_ENUM,
  EMOTION_INTENSITY_ENUM,
  EMOTION_TONE_ENUM,
  LANGUAGE_MODE_ENUM,
  SAMPLE_ID_ENUM,
  STUDIO_LIMITS,
  SUPPORTED_DELIVERY_TAGS,
  VOICE_ID_ENUM,
  sanitizePublicError,
} from './studioCatalog.ts';

export interface StoredMcpArtifact {
  id: string;
  ext: 'wav' | 'srt' | 'vtt';
  mimeType: string;
  buffer: Buffer;
  createdAt: number;
}

export interface McpActivityEntry {
  id: string;
  kind: 'voiceover' | 'subtitles' | 'script';
  title: string;
  summary: string;
  createdAt: string;
  voiceName?: string;
  durationSec?: number;
  artifactUrl?: string;
  srtUrl?: string;
  script?: string;
}

export interface StudioMcpServerOptions {
  /** Loopback or local base URL of the running Express server (e.g. http://127.0.0.1:3000). */
  apiBaseUrl: string;
  /** Optional Bearer token forwarded to protected server-side API routes. */
  authToken?: string;
  /** Public origin used when returning downloadable artifact URLs to external clients. */
  publicBaseOrigin?: string;
}

const MAX_ARTIFACTS = 30;
const ARTIFACT_TTL_MS = 2 * 60 * 60 * 1000;
const MAX_ACTIVITY_ITEMS = 30;

const artifactStore = new Map<string, StoredMcpArtifact>();
const activityFeed: McpActivityEntry[] = [];

export const MCP_TOOL_CATALOG = [
  {
    name: 'list_voices_and_tags',
    description:
      'List all available voices, emotion tones, intensity levels, tempo range, sample reel IDs, and bracketed delivery tags.',
  },
  {
    name: 'list_sample_scripts',
    description:
      'Search and list Zaid’s Hinglish reel script templates so Claude can match cadence, hook pacing, and tag structure.',
  },
  {
    name: 'list_studio_activity',
    description:
      'Read recent studio automation items (generated voiceovers, extracted subtitles, and pushed scripts).',
  },
  {
    name: 'push_script_to_studio',
    description:
      'Save a tagged Hinglish/Hindi/English script directly into the Studio automation queue for 1-click loading.',
  },
  {
    name: 'generate_voiceover',
    description:
      'Synthesize a studio-mastered 44.1 kHz WAV reel voiceover with optional emotion tone, intensity, tempo, and co-speaker routing.',
  },
  {
    name: 'extract_subtitles',
    description:
      'Transcribe a built-in sample reel, public HTTPS media URL, or base64 clip into multi-speaker .SRT/.VTT subtitles.',
  },
  {
    name: 'delete_studio_activity',
    description:
      'Delete a single studio activity item or clear all activity/artifacts. Destructive action — requires confirm: true.',
  },
] as const;

function pruneArtifacts() {
  const cutoff = Date.now() - ARTIFACT_TTL_MS;
  for (const [key, item] of artifactStore.entries()) {
    if (item.createdAt < cutoff) {
      artifactStore.delete(key);
    }
  }
  while (artifactStore.size > MAX_ARTIFACTS) {
    const oldestKey = artifactStore.keys().next().value;
    if (!oldestKey) break;
    artifactStore.delete(oldestKey);
  }
}

export function storeArtifact(
  ext: 'wav' | 'srt' | 'vtt',
  mimeType: string,
  buffer: Buffer
): string {
  pruneArtifacts();
  const id = `vo_${crypto.randomUUID()}`;
  artifactStore.set(id, {
    id,
    ext,
    mimeType,
    buffer,
    createdAt: Date.now(),
  });
  return `${id}.${ext}`;
}

export function getStoredArtifact(rawFile: string): StoredMcpArtifact | null {
  pruneArtifacts();
  const match = rawFile.match(/^(vo_[a-f0-9-]{8,64})\.(wav|srt|vtt)$/i);
  if (!match) return null;
  const item = artifactStore.get(match[1]);
  if (!item || item.ext !== match[2].toLowerCase()) return null;
  return item;
}

export function clearStoredArtifacts(): number {
  const count = artifactStore.size;
  artifactStore.clear();
  return count;
}

export function pushActivity(entry: McpActivityEntry) {
  activityFeed.unshift(entry);
  if (activityFeed.length > MAX_ACTIVITY_ITEMS) {
    activityFeed.length = MAX_ACTIVITY_ITEMS;
  }
}

export function getRecentMcpActivity(limit = MAX_ACTIVITY_ITEMS): McpActivityEntry[] {
  const safeLimit = Math.max(1, Math.min(MAX_ACTIVITY_ITEMS, Math.floor(limit)));
  return activityFeed.slice(0, safeLimit);
}

export function deleteActivityById(id: string): boolean {
  const idx = activityFeed.findIndex((item) => item.id === id);
  if (idx === -1) return false;
  activityFeed.splice(idx, 1);
  return true;
}

export function clearAllActivity(): number {
  const count = activityFeed.length;
  activityFeed.length = 0;
  return count;
}

export function estimateWavDurationSec(wavBuffer: Buffer, sampleRate: number): number {
  const dataBytes = Math.max(0, wavBuffer.byteLength - 44);
  return Number((dataBytes / (sampleRate * 2)).toFixed(2));
}

export function resolveBaseOrigin(req: Request): string {
  const envUrl = process.env.APP_URL?.trim();
  if (envUrl && /^https?:\/\//i.test(envUrl) && !envUrl.includes('MY_APP_URL')) {
    return envUrl.replace(/\/+$/, '');
  }
  const protoHeader = req.headers['x-forwarded-proto'];
  const rawProto =
    typeof protoHeader === 'string' && protoHeader
      ? protoHeader.split(',')[0].trim().toLowerCase()
      : (req.protocol || 'http').toLowerCase();
  const proto = rawProto === 'https' ? 'https' : 'http';
  const hostHeader = req.headers['x-forwarded-host'] || req.headers.host || 'localhost:3000';
  const rawHost =
    typeof hostHeader === 'string' ? hostHeader.split(',')[0].trim() : 'localhost:3000';
  const safeHost = /^[a-z0-9.-]+(?::\d{1,5})?$/i.test(rawHost) ? rawHost : 'localhost:3000';
  return `${proto}://${safeHost}`;
}

function isDisallowedIpAddress(ip: string): boolean {
  const normalized = ip.toLowerCase();
  if (net.isIPv4(normalized)) {
    const parts = normalized.split('.').map(Number);
    if (parts.length !== 4 || parts.some((n) => Number.isNaN(n))) return true;
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a >= 224) return true;
    return false;
  }

  if (net.isIPv6(normalized)) {
    if (
      normalized === '::' ||
      normalized === '::1' ||
      normalized.startsWith('fc') ||
      normalized.startsWith('fd') ||
      normalized.startsWith('fe80:') ||
      normalized.startsWith('ff')
    ) {
      return true;
    }
    if (normalized.startsWith('::ffff:')) {
      return isDisallowedIpAddress(normalized.slice('::ffff:'.length));
    }
    return false;
  }

  return true;
}

export async function fetchSafePublicMedia(
  rawUrl: string
): Promise<{ buffer: Buffer; mimeType: string; fileName: string }> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error('Invalid mediaUrl provided.');
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new Error('mediaUrl must use https:// or http://.');
  }

  const hostname = parsed.hostname.toLowerCase();
  if (
    hostname === 'localhost' ||
    hostname.endsWith('.local') ||
    hostname.endsWith('.internal') ||
    hostname.endsWith('.localhost')
  ) {
    throw new Error('Private or local hostnames are not allowed for mediaUrl.');
  }

  if (net.isIP(hostname) !== 0) {
    if (isDisallowedIpAddress(hostname)) {
      throw new Error('Private or loopback IP addresses are not allowed for mediaUrl.');
    }
  } else {
    const records = await dns.lookup(hostname, { all: true });
    if (!records.length || records.some((r) => isDisallowedIpAddress(r.address))) {
      throw new Error('mediaUrl resolved to a restricted or private IP address.');
    }
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  try {
    const response = await fetch(parsed.toString(), {
      method: 'GET',
      redirect: 'error',
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`Failed to fetch mediaUrl (HTTP ${response.status}).`);
    }
    const contentLength = Number(response.headers.get('content-length') || 0);
    if (contentLength > STUDIO_LIMITS.maxMediaUrlBytes) {
      throw new Error('Remote media file exceeds the 25 MB limit.');
    }

    const arrayBuf = await response.arrayBuffer();
    if (arrayBuf.byteLength === 0) {
      throw new Error('Remote media file was empty.');
    }
    if (arrayBuf.byteLength > STUDIO_LIMITS.maxMediaUrlBytes) {
      throw new Error('Remote media file exceeds the 25 MB limit.');
    }

    const contentType = (response.headers.get('content-type') || 'application/octet-stream')
      .split(';')[0]
      .trim();
    const pathnameBase = path.basename(parsed.pathname) || 'remote-media.mp4';
    return {
      buffer: Buffer.from(arrayBuf),
      mimeType: contentType,
      fileName: pathnameBase,
    };
  } finally {
    clearTimeout(timer);
  }
}

export function isMcpAuthorized(req: Request): { ok: boolean; authConfigured: boolean } {
  const configured = process.env.MCP_AUTH_TOKEN?.trim() || '';
  if (!configured) {
    return { ok: true, authConfigured: false };
  }

  const authHeader = req.headers.authorization;
  if (typeof authHeader !== 'string' || !authHeader.startsWith('Bearer ')) {
    return { ok: false, authConfigured: true };
  }

  const provided = authHeader.slice('Bearer '.length).trim();
  const expectedHash = crypto.createHash('sha256').update(configured).digest();
  const providedHash = crypto.createHash('sha256').update(provided).digest();
  return {
    ok: crypto.timingSafeEqual(expectedHash, providedHash),
    authConfigured: true,
  };
}

export function applyMcpCorsHeaders(req: Request, res: Response, authConfigured: boolean) {
  const origin = typeof req.headers.origin === 'string' ? req.headers.origin.trim() : '';
  const host = typeof req.headers.host === 'string' ? req.headers.host.trim() : '';
  const isAllowedOrigin =
    /^https:\/\/([a-z0-9-]+\.)?claude\.(ai|com)$/i.test(origin) ||
    /^https?:\/\/localhost(:\d+)?$/i.test(origin) ||
    /^https?:\/\/127\.0\.0\.1(:\d+)?$/i.test(origin) ||
    (host.length > 0 && (origin === `https://${host}` || origin === `http://${host}`));

  if (authConfigured) {
    if (origin && isAllowedOrigin) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
    }
  } else {
    res.setHeader('Access-Control-Allow-Origin', origin && isAllowedOrigin ? origin : '*');
    if (origin && isAllowedOrigin) {
      res.setHeader('Vary', 'Origin');
    }
  }

  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'Content-Type, Accept, Authorization, Mcp-Session-Id, Mcp-Protocol-Version'
  );
  res.setHeader('Access-Control-Expose-Headers', 'Mcp-Session-Id, Mcp-Protocol-Version');
}

function normalizeApiBaseUrl(raw: string): string {
  const parsed = new URL(raw);
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('STUDIO_API_URL must use http:// or https://.');
  }
  return parsed.origin + parsed.pathname.replace(/\/+$/, '');
}

async function callStudioApi<T>(
  options: StudioMcpServerOptions,
  routePath: string,
  init: { method?: 'GET' | 'POST' | 'DELETE'; body?: unknown; timeoutMs?: number } = {}
): Promise<T> {
  const baseUrl = normalizeApiBaseUrl(options.apiBaseUrl);
  const url = `${baseUrl}${routePath}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), init.timeoutMs ?? 20000);

  const headers: Record<string, string> = {
    Accept: 'application/json',
  };
  if (init.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (options.authToken) {
    headers.Authorization = `Bearer ${options.authToken}`;
  }

  try {
    const res = await fetch(url, {
      method: init.method ?? 'GET',
      headers,
      body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
      signal: controller.signal,
    });

    const text = await res.text();
    let parsed: Record<string, unknown> = {};
    try {
      parsed = text ? (JSON.parse(text) as Record<string, unknown>) : {};
    } catch {
      parsed = {};
    }

    if (!res.ok) {
      const apiErr =
        typeof parsed.error === 'string' && parsed.error
          ? parsed.error
          : `Studio API request failed (HTTP ${res.status}).`;
      throw new Error(sanitizePublicError(apiErr));
    }
    return parsed as T;
  } catch (err) {
    throw new Error(sanitizePublicError(err, 'Failed to reach Studio API route.'));
  } finally {
    clearTimeout(timer);
  }
}

function toAbsoluteArtifactUrl(
  maybeRelativePath: string | undefined,
  options: StudioMcpServerOptions
): string | undefined {
  if (!maybeRelativePath) return undefined;
  if (/^https?:\/\//i.test(maybeRelativePath)) return maybeRelativePath;
  const origin = (options.publicBaseOrigin || options.apiBaseUrl).replace(/\/+$/, '');
  const normalizedPath = maybeRelativePath.startsWith('/')
    ? maybeRelativePath
    : `/${maybeRelativePath}`;
  return `${origin}${normalizedPath}`;
}

export function createStudioMcpServer(options: StudioMcpServerOptions): McpServer {
  const server = new McpServer(
    {
      name: 'zaid-voiceover-studio',
      title: 'Zaid Voiceover & Subtitle Studio',
      version: '2.0.0',
    },
    {
      maxToolInputElements: 64,
      instructions:
        'Secure MCP server for Zaid Voiceover & Subtitle Studio. Call list_voices_and_tags and list_sample_scripts before writing new scripts, push_script_to_studio to queue scripts in the web UI, generate_voiceover to create 44.1 kHz WAV audio with emotion tone & intensity control, extract_subtitles to transcribe audio/video clips, list_studio_activity to inspect recent outputs, and delete_studio_activity (requires confirm: true) to remove items.',
    }
  );

  // 1. Read-only: list voices, emotion tones, intensities, and tags
  server.registerTool(
    'list_voices_and_tags',
    {
      title: 'List Voices, Emotion Tones & Tags',
      description:
        'List all available Zaid Voiceover Studio voice personas, emotion tone presets, intensity levels, tempo limits, sample reel IDs, and bracketed emotional delivery tags.',
      inputSchema: {},
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async () => {
      try {
        const data = await callStudioApi<Record<string, unknown>>(options, '/api/studio/options');
        return {
          content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        };
      } catch (err) {
        return {
          isError: true,
          content: [{ type: 'text', text: sanitizePublicError(err) }],
        };
      }
    }
  );

  // 2. Read-only: search/list sample scripts
  server.registerTool(
    'list_sample_scripts',
    {
      title: 'List & Search Sample Scripts',
      description:
        'Search and retrieve Zaid’s high-retention Hinglish reel script templates so you can match the exact cadence, pacing, and tag structure.',
      inputSchema: {
        query: z
          .string()
          .trim()
          .max(STUDIO_LIMITS.maxSearchQueryChars)
          .optional()
          .describe('Optional keyword to filter script titles, tags, or dialogue.'),
        limit: z
          .number()
          .int()
          .min(1)
          .max(STUDIO_LIMITS.maxSampleLimit)
          .optional()
          .default(5)
          .describe('Maximum number of scripts to return (1-18).'),
      },
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async ({ query, limit }) => {
      try {
        const params = new URLSearchParams();
        params.set('limit', String(limit ?? 5));
        if (query) params.set('query', query);
        const data = await callStudioApi<{ scripts: unknown[] }>(
          options,
          `/api/studio/scripts?${params.toString()}`
        );
        return {
          content: [{ type: 'text', text: JSON.stringify(data.scripts, null, 2) }],
        };
      } catch (err) {
        return {
          isError: true,
          content: [{ type: 'text', text: sanitizePublicError(err) }],
        };
      }
    }
  );

  // 3. Read-only: list studio activity feed
  server.registerTool(
    'list_studio_activity',
    {
      title: 'List Studio Activity',
      description:
        'Return recent automation activity items from the Studio feed (generated voiceovers, extracted subtitles, and queued scripts) including their IDs.',
      inputSchema: {
        limit: z
          .number()
          .int()
          .min(1)
          .max(STUDIO_LIMITS.maxActivityLimit)
          .optional()
          .default(10)
          .describe('Maximum number of activity items to return (1-30).'),
      },
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async ({ limit }) => {
      try {
        const data = await callStudioApi<{ items: McpActivityEntry[] }>(
          options,
          `/api/mcp/activity?limit=${encodeURIComponent(String(limit ?? 10))}`
        );
        return {
          content: [{ type: 'text', text: JSON.stringify(data.items, null, 2) }],
        };
      } catch (err) {
        return {
          isError: true,
          content: [{ type: 'text', text: sanitizePublicError(err) }],
        };
      }
    }
  );

  // 4. Create: push script into studio queue
  server.registerTool(
    'push_script_to_studio',
    {
      title: 'Push Script to Studio',
      description:
        'Send a tagged Hinglish/Hindi/English script directly to the Zaid Voiceover Studio web interface so the user can review, adjust emotion tone, or voice it with one click.',
      inputSchema: {
        title: z
          .string()
          .trim()
          .min(1)
          .max(STUDIO_LIMITS.maxTitleChars)
          .optional()
          .describe('Short title shown in the Studio feed (max 80 chars).'),
        script: z
          .string()
          .trim()
          .min(1)
          .max(STUDIO_LIMITS.maxScriptChars)
          .describe('Complete tagged script ready for Voiceover Studio (max 3,500 chars).'),
      },
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: false,
        openWorldHint: false,
      },
    },
    async ({ title, script }) => {
      try {
        const data = await callStudioApi<{ item: McpActivityEntry }>(options, '/api/studio/scripts', {
          method: 'POST',
          body: { title, script },
        });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                {
                  status: 'queued',
                  id: data.item.id,
                  title: data.item.title,
                  chars: script.length,
                  message: `Pushed "${data.item.title}" to Zaid Voiceover Studio. Open the web app and click "Load into Studio" in the Claude MCP section.`,
                },
                null,
                2
              ),
            },
          ],
        };
      } catch (err) {
        return {
          isError: true,
          content: [{ type: 'text', text: sanitizePublicError(err) }],
        };
      }
    }
  );

  // 5. Generate: synthesize studio WAV voiceover with emotion tone & intensity
  server.registerTool(
    'generate_voiceover',
    {
      title: 'Generate Studio Voiceover',
      description:
        'Synthesize a studio-mastered 44.1 kHz WAV Hinglish/Hindi/English reel voiceover. Supports bracketed emotional tags, overall emotionTone (auto, emotional, excited, calm, serious, playful, curious, confident, sad), emotionIntensity (subtle, balanced, expressive), tempo, and dual-speaker co-speaker routing.',
      inputSchema: {
        script: z
          .string()
          .trim()
          .min(1)
          .max(STUDIO_LIMITS.maxScriptChars)
          .describe('Tagged voiceover script (max 3,500 chars).'),
        voiceName: z
          .enum(VOICE_ID_ENUM)
          .optional()
          .default('ZaidClearConfident')
          .describe('Primary voice persona.'),
        secondaryVoiceName: z
          .enum(VOICE_ID_ENUM)
          .optional()
          .default('Fenrir')
          .describe('Secondary voice used for co-speaker dialogue (e.g. Papa, Champak Chacha).'),
        emotionTone: z
          .enum(EMOTION_TONE_ENUM)
          .optional()
          .default('auto')
          .describe('Overall emotional tone override for the script (or auto to follow bracketed tags).'),
        emotionIntensity: z
          .enum(EMOTION_INTENSITY_ENUM)
          .optional()
          .default('balanced')
          .describe('How strongly the emotional tone should be performed.'),
        tempo: z
          .number()
          .min(STUDIO_LIMITS.minTempo)
          .max(STUDIO_LIMITS.maxTempo)
          .optional()
          .default(STUDIO_LIMITS.defaultTempo)
          .describe('Speaking pace multiplier (0.8-1.35; 1.1 is punchy reel pace).'),
        continuousFlow: z
          .boolean()
          .optional()
          .default(true)
          .describe('Remove unnatural silences for continuous creator flow.'),
        matchReferenceAccent: z
          .boolean()
          .optional()
          .default(true)
          .describe('Apply North Indian Hinglish phonetic conditioning.'),
        styleDirection: z
          .string()
          .trim()
          .max(STUDIO_LIMITS.maxStyleDirectionChars)
          .optional()
          .describe('Optional extra vocal delivery note (max 420 chars).'),
        title: z
          .string()
          .trim()
          .max(STUDIO_LIMITS.maxTitleChars)
          .optional()
          .describe('Optional label shown in the Studio MCP Activity Feed.'),
      },
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: false,
        openWorldHint: true,
      },
    },
    async (args) => {
      try {
        const data = await callStudioApi<{
          status: string;
          activityId: string;
          artifactPath: string;
          durationSec: number;
          sampleRate: number;
          voiceName: string;
          secondaryVoiceName?: string;
          emotionTone: string;
          emotionIntensity: string;
          modelUsed: string;
          detectedCues: string[];
          conditionedText: string;
        }>(options, '/api/studio/voiceovers', {
          method: 'POST',
          body: args,
          timeoutMs: 90000,
        });

        const audioUrl = toAbsoluteArtifactUrl(data.artifactPath, options);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                {
                  status: data.status,
                  activityId: data.activityId,
                  audioUrl,
                  durationSec: data.durationSec,
                  sampleRate: data.sampleRate,
                  voiceName: data.voiceName,
                  secondaryVoiceName: data.secondaryVoiceName,
                  emotionTone: data.emotionTone,
                  emotionIntensity: data.emotionIntensity,
                  modelUsed: data.modelUsed,
                  detectedCues: data.detectedCues,
                  conditionedText: data.conditionedText,
                },
                null,
                2
              ),
            },
          ],
        };
      } catch (err) {
        return {
          isError: true,
          content: [{ type: 'text', text: sanitizePublicError(err) }],
        };
      }
    }
  );

  // 6. Transcribe: extract timestamped subtitles
  server.registerTool(
    'extract_subtitles',
    {
      title: 'Extract Multi-Speaker Subtitles',
      description:
        'Transcribe an audio or video clip into timestamped subtitles with multi-speaker detection (Person 1, Person 2, etc.) and .SRT/.VTT output. Provide exactly one of sampleId, mediaUrl (public HTTPS), or mediaBase64.',
      inputSchema: {
        sampleId: z
          .enum(SAMPLE_ID_ENUM)
          .optional()
          .describe('ID of a built-in reference reel to transcribe.'),
        mediaUrl: z
          .string()
          .trim()
          .url()
          .max(2048)
          .optional()
          .describe('Public HTTP/HTTPS URL to an MP3, WAV, M4A, MP4, MOV, or WEBM file (max 25 MB).'),
        mediaBase64: z
          .string()
          .max(17_000_000)
          .optional()
          .describe('Base64-encoded audio or video bytes (decoded max 12 MB).'),
        mimeType: z
          .string()
          .trim()
          .max(100)
          .optional()
          .describe('MIME type when passing mediaBase64 (e.g. video/mp4, audio/mpeg, audio/wav).'),
        languageMode: z
          .enum(LANGUAGE_MODE_ENUM)
          .optional()
          .default('hinglish')
          .describe('Output script style for the generated subtitles.'),
        captionStyle: z
          .enum(CAPTION_STYLE_ENUM)
          .optional()
          .default('reel')
          .describe('Short punchy reel captions (2-6 words) or full sentences.'),
        includeSpeakers: z
          .boolean()
          .optional()
          .default(true)
          .describe('Prefix distinct voices as Person 1, Person 2, etc.'),
      },
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: false,
        openWorldHint: true,
      },
    },
    async (args) => {
      const providedSources = [args.sampleId, args.mediaUrl, args.mediaBase64].filter(Boolean).length;
      if (providedSources !== 1) {
        return {
          isError: true,
          content: [
            {
              type: 'text',
              text: 'Provide exactly one source: sampleId (day4-reel, v3-guide, day3-original), mediaUrl (public HTTPS URL), or mediaBase64.',
            },
          ],
        };
      }

      try {
        const data = await callStudioApi<{
          activityId: string;
          detectedLanguage: string;
          speakerCount: number;
          speakers: string[];
          srtPath: string;
          cues: unknown[];
          srt: string;
          vtt: string;
          fullTranscript: string;
        }>(options, '/api/studio/subtitles', {
          method: 'POST',
          body: args,
          timeoutMs: 90000,
        });

        const srtUrl = toAbsoluteArtifactUrl(data.srtPath, options);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                {
                  activityId: data.activityId,
                  detectedLanguage: data.detectedLanguage,
                  speakerCount: data.speakerCount,
                  speakers: data.speakers,
                  srtUrl,
                  cues: data.cues,
                  srt: data.srt,
                  vtt: data.vtt,
                  fullTranscript: data.fullTranscript,
                },
                null,
                2
              ),
            },
          ],
        };
      } catch (err) {
        return {
          isError: true,
          content: [{ type: 'text', text: sanitizePublicError(err) }],
        };
      }
    }
  );

  // 7. Destructive (confirmation-gated): delete single activity item or clear all
  server.registerTool(
    'delete_studio_activity',
    {
      title: 'Delete Studio Activity or Clear Artifacts',
      description:
        'Destructive action: permanently deletes one studio activity item by id, or clears all activity items (and optionally stored WAV/SRT artifacts) when clearAll is true. Always ask the user for explicit approval first, then pass confirm: true.',
      inputSchema: {
        id: z
          .string()
          .trim()
          .regex(/^act_[a-f0-9-]{8,64}$/i)
          .optional()
          .describe('ID of a single activity entry to delete (from list_studio_activity).'),
        clearAll: z
          .boolean()
          .optional()
          .default(false)
          .describe('When true, removes all activity entries.'),
        clearArtifacts: z
          .boolean()
          .optional()
          .default(false)
          .describe('When clearAll is true, also deletes all stored WAV/SRT artifacts from memory.'),
        confirm: z
          .boolean()
          .default(false)
          .describe('Must be explicitly set to true after user approval to execute deletion.'),
      },
      annotations: {
        readOnlyHint: false,
        destructiveHint: true,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async ({ id, clearAll, clearArtifacts, confirm }) => {
      if (!clearAll && !id) {
        return {
          isError: true,
          content: [
            {
              type: 'text',
              text: 'Specify either an activity id to delete or set clearAll: true.',
            },
          ],
        };
      }

      if (confirm !== true) {
        const target = clearAll
          ? `ALL studio activity entries${clearArtifacts ? ' and ALL stored WAV/SRT artifacts' : ''}`
          : `studio activity entry "${id}"`;
        return {
          isError: true,
          content: [
            {
              type: 'text',
              text: `Confirmation required: this destructive action will permanently remove ${target}. Ask the user to confirm, then retry with confirm: true.`,
            },
          ],
        };
      }

      try {
        if (clearAll) {
          const data = await callStudioApi<{ removedItems: number; removedArtifacts: number }>(
            options,
            '/api/mcp/activity',
            {
              method: 'DELETE',
              body: { confirm: true, clearArtifacts: Boolean(clearArtifacts) },
            }
          );
          return {
            content: [{ type: 'text', text: JSON.stringify({ status: 'cleared', ...data }, null, 2) }],
          };
        }

        const data = await callStudioApi<{ deletedId: string }>(
          options,
          `/api/mcp/activity/${encodeURIComponent(id!)}`,
          {
            method: 'DELETE',
            body: { confirm: true },
          }
        );
        return {
          content: [{ type: 'text', text: JSON.stringify({ status: 'deleted', ...data }, null, 2) }],
        };
      } catch (err) {
        return {
          isError: true,
          content: [{ type: 'text', text: sanitizePublicError(err) }],
        };
      }
    }
  );

  // Resource: Studio Formatting Guide
  server.registerResource(
    'studio-guide',
    'zaid://studio/guide',
    {
      title: 'Zaid Voiceover Studio Formatting Guide',
      description:
        'How to write Hinglish reel scripts with bracketed emotion tags, overall emotion tones, pauses, and studio voices.',
      mimeType: 'text/markdown',
    },
    async (uri) => {
      const guideText = [
        '# Zaid Voiceover Studio — Claude Automation Guide',
        '',
        '## Voices',
        ...ALLOWED_STUDIO_VOICES.map((v) => `- \`${v.id}\`: ${v.label} — ${v.bestFor}`),
        '',
        '## Emotion Tones & Intensity',
        `- Tones: ${EMOTION_TONE_ENUM.join(', ')}`,
        `- Intensity: ${EMOTION_INTENSITY_ENUM.join(', ')}`,
        '',
        '## Supported Delivery Tags',
        SUPPORTED_DELIVERY_TAGS.join(', '),
        '',
        '## Recommended Workflow',
        '1. Call `list_sample_scripts` (optionally with `query`) to mirror Zaid’s punchy Hinglish hook style.',
        '2. Draft the tagged script and call `push_script_to_studio` or `generate_voiceover`.',
        '3. Share the returned downloadable `.wav` URL with the user.',
        '4. Before deleting or clearing any studio history, ask the user and pass `confirm: true` to `delete_studio_activity`.',
      ].join('\n');

      return {
        contents: [{ uri: uri.href, mimeType: 'text/markdown', text: guideText }],
      };
    }
  );

  // Prompts
  server.registerPrompt(
    'hinglish_viral_reel_script',
    {
      title: 'Hinglish Viral Reel Script + Voiceover',
      description:
        'Write a punchy Hinglish reel script with Zaid Voiceover Studio emotional tags and generate the WAV voiceover automatically.',
      argsSchema: {
        topic: z.string().min(1).max(200).describe('What the reel is about.'),
        cta_keyword: z.string().max(40).optional().describe('Comment keyword for DM automation.'),
      },
    },
    ({ topic, cta_keyword }) => ({
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text: `First call list_sample_scripts and list_voices_and_tags. Then write a punchy 25-35 second Hinglish Instagram Reel script about "${topic}" with a strong hook, short pause, emotional pacing tags ([curious], [excited], [serious], [confident], [soft]), and a "${cta_keyword || 'GUIDE'}" comment CTA. Then call generate_voiceover to produce the 44.1 kHz WAV file and push_script_to_studio so it appears in the web studio.`,
          },
        },
      ],
    })
  );

  server.registerPrompt(
    'reel_subtitle_remix',
    {
      title: 'Reel Subtitle Remix',
      description:
        'Extract timestamped multi-speaker subtitles from a reel and turn the transcript into a fresh Hinglish script + voiceover.',
      argsSchema: {
        sampleId: z
          .enum(SAMPLE_ID_ENUM)
          .optional()
          .describe('Optional built-in reel ID (day4-reel, v3-guide, day3-original).'),
      },
    },
    ({ sampleId }) => ({
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text: `Call extract_subtitles with sampleId "${sampleId || 'day4-reel'}" and includeSpeakers=true, summarize the detected speakers and hooks, and optionally generate a remixed Hinglish voiceover using generate_voiceover.`,
          },
        },
      ],
    })
  );

  return server;
}

export async function handleMcpGet(req: Request, res: Response, internalApiBaseUrl: string) {
  const auth = isMcpAuthorized(req);
  applyMcpCorsHeaders(req, res, auth.authConfigured);
  if (!auth.ok) {
    res
      .status(401)
      .json({ error: 'Unauthorized MCP request. Provide Authorization: Bearer <MCP_AUTH_TOKEN>.' });
    return;
  }

  const accept = typeof req.headers.accept === 'string' ? req.headers.accept : '';
  if (accept.includes('text/event-stream')) {
    res.status(200);
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('MCP-Protocol-Version', '2025-03-26');
    res.write(': zaid-voiceover-mcp-ready\n\n');

    const timer = setInterval(() => {
      if (!res.writableEnded) {
        res.write(': keepalive\n\n');
      }
    }, 25000);

    req.on('close', () => {
      clearInterval(timer);
      if (!res.writableEnded) {
        res.end();
      }
    });
    return;
  }

  const baseOrigin = resolveBaseOrigin(req);
  res.json({
    name: 'zaid-voiceover-studio',
    title: 'Zaid Voiceover & Subtitle Studio MCP',
    version: '2.0.0',
    sdk: '@modelcontextprotocol/sdk',
    protocol: 'mcp',
    protocolVersion: '2025-03-26',
    endpoint: `${baseOrigin}/mcp`,
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
    authRequired: auth.authConfigured,
    tools: MCP_TOOL_CATALOG,
  });
}

export async function handleMcpDelete(req: Request, res: Response) {
  const auth = isMcpAuthorized(req);
  applyMcpCorsHeaders(req, res, auth.authConfigured);
  if (!auth.ok) {
    res.status(401).json({ error: 'Unauthorized MCP request.' });
    return;
  }
  res.status(200).json({ closed: true });
}

export async function handleMcpPost(req: Request, res: Response, internalApiBaseUrl: string) {
  const auth = isMcpAuthorized(req);
  applyMcpCorsHeaders(req, res, auth.authConfigured);
  if (!auth.ok) {
    res.status(401).json({
      jsonrpc: '2.0',
      id: null,
      error: {
        code: -32001,
        message: 'Unauthorized MCP request. Provide a valid Bearer token.',
      },
    });
    return;
  }

  const server = createStudioMcpServer({
    apiBaseUrl: internalApiBaseUrl,
    authToken: process.env.MCP_AUTH_TOKEN?.trim() || undefined,
    publicBaseOrigin: resolveBaseOrigin(req),
  });

  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });

  res.on('close', () => {
    void transport.close();
    void server.close();
  });

  try {
    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
  } catch (err) {
    const message = sanitizePublicError(err, 'MCP execution failed.');
    if (!res.headersSent) {
      res.status(500).json({
        jsonrpc: '2.0',
        id: null,
        error: { code: -32603, message },
      });
    }
  }
}
