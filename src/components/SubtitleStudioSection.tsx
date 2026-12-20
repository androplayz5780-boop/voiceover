import {
  Check,
  Copy,
  Download,
  FileAudio,
  FileVideo,
  Loader2,
  Send,
  Subtitles,
  Upload,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { REFERENCE_SAMPLES } from '../data/portfolioData';

export interface SubtitleCueItem {
  id: number;
  startSec: number;
  endSec: number;
  speaker: string;
  text: string;
}

interface SubtitleStudioSectionProps {
  onSendTranscriptToStudio: (transcriptText: string) => void;
}

const LANGUAGE_MODES = [
  { id: 'hinglish', label: 'Hinglish (Roman + English)' },
  { id: 'hindi', label: 'Hindi (Devanagari)' },
  { id: 'auto', label: 'Auto-Detect Original' },
  { id: 'english', label: 'English Subtitles' },
] as const;

const CAPTION_STYLES = [
  { id: 'reel', label: 'Reel Captions (2–6 words)' },
  { id: 'sentences', label: 'Standard Sentences' },
] as const;

function formatSrtTimestamp(totalSeconds: number): string {
  const clamped = Math.max(0, totalSeconds);
  const hours = Math.floor(clamped / 3600);
  const minutes = Math.floor((clamped % 3600) / 60);
  const seconds = Math.floor(clamped % 60);
  const millis = Math.round((clamped - Math.floor(clamped)) * 1000) % 1000;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')},${String(millis).padStart(3, '0')}`;
}

function formatCompactTimestamp(totalSeconds: number): string {
  const clamped = Math.max(0, totalSeconds);
  const mins = Math.floor(clamped / 60);
  const secs = Math.floor(clamped % 60);
  const tenths = Math.floor((clamped - Math.floor(clamped)) * 10);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${tenths}`;
}

function formatSrtContent(cues: SubtitleCueItem[], includeSpeakers: boolean): string {
  return cues
    .map((cue, idx) => {
      const line =
        includeSpeakers && cue.speaker.trim() ? `${cue.speaker.trim()}: ${cue.text}` : cue.text;
      return `${idx + 1}\n${formatSrtTimestamp(cue.startSec)} --> ${formatSrtTimestamp(cue.endSec)}\n${line}`;
    })
    .join('\n\n');
}

function formatVttContent(cues: SubtitleCueItem[], includeSpeakers: boolean): string {
  const body = cues
    .map((cue) => {
      const line =
        includeSpeakers && cue.speaker.trim() ? `${cue.speaker.trim()}: ${cue.text}` : cue.text;
      return `${formatSrtTimestamp(cue.startSec).replace(',', '.')} --> ${formatSrtTimestamp(cue.endSec).replace(',', '.')}\n${line}`;
    })
    .join('\n\n');
  return `WEBVTT\n\n${body}`;
}

function getSpeakerToneClasses(speaker: string): string {
  const match = speaker.match(/(\d+)/);
  const idx = match ? (Number(match[1]) - 1) % 4 : 0;
  if (idx === 1) return 'border-sky-500/35 bg-sky-500/10 text-sky-300';
  if (idx === 2) return 'border-amber-500/35 bg-amber-500/10 text-amber-300';
  if (idx === 3) return 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300';
  return 'border-rose-500/35 bg-rose-500/10 text-rose-300';
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function triggerDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function SubtitleStudioSection({
  onSendTranscriptToStudio,
}: SubtitleStudioSectionProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isVideo, setIsVideo] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const [languageMode, setLanguageMode] = useState<string>('hinglish');
  const [captionStyle, setCaptionStyle] = useState<string>('reel');
  const [includeSpeakerLabels, setIncludeSpeakerLabels] = useState<boolean>(true);

  const [isTranscribing, setIsTranscribing] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [cues, setCues] = useState<SubtitleCueItem[]>([]);
  const [detectedLanguage, setDetectedLanguage] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'cues' | 'srt' | 'text'>('cues');
  const [mediaTime, setMediaTime] = useState<number>(0);
  const [copiedState, setCopiedState] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const loadLocalFile = (file: File) => {
    if (file.size > 80 * 1024 * 1024) {
      setErrorMsg('File is over 80 MB. Please upload an audio or video clip under 80 MB.');
      return;
    }

    const lower = file.name.toLowerCase();
    const looksVideo =
      file.type.startsWith('video/') ||
      /\.(mp4|mov|webm|mkv|m4v|mpeg|mpg)$/.test(lower);
    const looksAudio =
      file.type.startsWith('audio/') ||
      /\.(mp3|wav|wave|m4a|aac|ogg|oga|flac|opus|weba)$/.test(lower);

    if (!looksVideo && !looksAudio) {
      setErrorMsg('Unsupported file type. Upload MP3, WAV, M4A, AAC, OGG, FLAC, MP4, MOV, or WEBM.');
      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    setSelectedFile(file);
    setIsVideo(looksVideo);
    setPreviewUrl(URL.createObjectURL(file));
    setCues([]);
    setDetectedLanguage(null);
    setErrorMsg(null);
    setMediaTime(0);
  };

  const handleLoadSampleVideo = async (videoUrl: string, title: string) => {
    setErrorMsg(null);
    try {
      const response = await fetch(videoUrl);
      if (!response.ok) {
        throw new Error('Could not load reference video sample.');
      }
      const blob = await response.blob();
      const safeName = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '_')}.mp4`;
      const sampleFile = new File([blob], safeName, { type: 'video/mp4' });
      loadLocalFile(sampleFile);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to load sample video.');
    }
  };

  const handleTranscribe = async () => {
    if (!selectedFile) {
      setErrorMsg('Upload an audio or video file first to generate subtitles.');
      return;
    }

    setIsTranscribing(true);
    setErrorMsg(null);

    try {
      const params = new URLSearchParams({
        languageMode,
        captionStyle,
        includeSpeakers: String(includeSpeakerLabels),
      });

      const response = await fetch(`/api/subtitles/transcribe?${params.toString()}`, {
        method: 'POST',
        headers: {
          'Content-Type': selectedFile.type || 'application/octet-stream',
          'X-File-Name': encodeURIComponent(selectedFile.name),
        },
        body: selectedFile,
      });

      const rawText = await response.text();
      let data: {
        detectedLanguage?: string;
        fullTranscript?: string;
        cues?: Array<Partial<SubtitleCueItem>>;
        error?: string;
      } = {};

      if (rawText) {
        try {
          data = JSON.parse(rawText);
        } catch {
          throw new Error(
            response.ok
              ? 'Server returned an unexpected non-JSON subtitle response.'
              : `Subtitle request failed (${response.status}): ${rawText.slice(0, 140)}`
          );
        }
      }

      if (!response.ok) {
        throw new Error(data.error || `Subtitle extraction failed (${response.status}).`);
      }

      const extractedCues: SubtitleCueItem[] = Array.isArray(data.cues)
        ? data.cues.map((c, idx) => ({
            id: typeof c.id === 'number' ? c.id : idx + 1,
            startSec: typeof c.startSec === 'number' ? c.startSec : 0,
            endSec: typeof c.endSec === 'number' ? c.endSec : 0,
            speaker: typeof c.speaker === 'string' && c.speaker.trim() ? c.speaker.trim() : 'Person 1',
            text: typeof c.text === 'string' ? c.text : '',
          }))
        : [];
      setCues(extractedCues);
      setDetectedLanguage(data.detectedLanguage || 'Detected Speech');
      setViewMode('cues');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to extract subtitles.');
    } finally {
      setIsTranscribing(false);
    }
  };

  const handleCueTextChange = (cueId: number, nextText: string) => {
    setCues((prev) =>
      prev.map((c) => (c.id === cueId ? { ...c, text: nextText } : c))
    );
  };

  const handleCueSpeakerChange = (cueId: number, nextSpeaker: string) => {
    setCues((prev) =>
      prev.map((c) => (c.id === cueId ? { ...c, speaker: nextSpeaker } : c))
    );
  };

  const seekMediaTo = (targetSec: number) => {
    const target = Math.max(0, targetSec);
    setMediaTime(target);
    if (isVideo && videoRef.current) {
      videoRef.current.currentTime = target;
      void videoRef.current.play().catch(() => {});
    } else if (!isVideo && audioRef.current) {
      audioRef.current.currentTime = target;
      void audioRef.current.play().catch(() => {});
    }
  };

  const srtText = useMemo(
    () => formatSrtContent(cues, includeSpeakerLabels),
    [cues, includeSpeakerLabels]
  );
  const vttText = useMemo(
    () => formatVttContent(cues, includeSpeakerLabels),
    [cues, includeSpeakerLabels]
  );
  const plainTranscript = useMemo(
    () =>
      cues
        .map((c) => {
          const text = c.text.trim();
          if (!text) return '';
          return includeSpeakerLabels && c.speaker.trim()
            ? `${c.speaker.trim()}: ${text}`
            : text;
        })
        .filter(Boolean)
        .join('\n'),
    [cues, includeSpeakerLabels]
  );

  const uniqueSpeakers = useMemo(() => {
    const set = new Set<string>();
    for (const c of cues) {
      if (c.speaker.trim()) set.add(c.speaker.trim());
    }
    return Array.from(set);
  }, [cues]);

  const activeCue = useMemo(
    () => cues.find((c) => mediaTime >= c.startSec && mediaTime <= c.endSec) ?? null,
    [cues, mediaTime]
  );

  const baseDownloadName = useMemo(() => {
    if (!selectedFile) return 'subtitles';
    return selectedFile.name.replace(/\.[^.]+$/, '') || 'subtitles';
  }, [selectedFile]);

  const handleCopy = async () => {
    const content = viewMode === 'srt' ? srtText : plainTranscript;
    if (!content) return;
    try {
      await navigator.clipboard.writeText(content);
      setCopiedState(true);
      setTimeout(() => setCopiedState(false), 1800);
    } catch {
      setErrorMsg('Clipboard access blocked. Use Download .SRT or Download .TXT instead.');
    }
  };

  return (
    <section id="subtitles" className="border-t border-zinc-900 bg-[#050505] py-14 sm:py-16">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col gap-3 border-b border-zinc-900 pb-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-medium text-rose-400">Speech to Text · Subtitle Generator</p>
            <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-zinc-50 sm:text-3xl text-balance">
              Upload Audio or Video to Extract Subtitles
            </h2>
          </div>
          <p className="max-w-md text-xs leading-relaxed text-zinc-400">
            Drop any MP3, WAV, M4A, MP4, or MOV file to detect distinct voices (Person 1, Person 2)
            and export synced Hinglish, Hindi, or English .SRT / .VTT subtitles.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 items-stretch">
          {/* Left: Upload Zone + Live Media Preview + Controls */}
          <div className="flex flex-col justify-between rounded-2xl border border-zinc-800 bg-zinc-950 p-6 lg:col-span-5">
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*,video/*,.mp3,.wav,.m4a,.aac,.ogg,.flac,.mp4,.mov,.webm,.mkv"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) loadLocalFile(file);
                  e.target.value = '';
                }}
              />

              <div
                role="button"
                tabIndex={0}
                onClick={() => fileInputRef.current?.click()}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  const file = e.dataTransfer.files?.[0];
                  if (file) loadLocalFile(file);
                }}
                className={`flex flex-col items-center justify-center rounded-xl border border-dashed px-5 py-7 text-center transition-colors cursor-pointer ${
                  isDragging
                    ? 'border-rose-500 bg-rose-500/10'
                    : 'border-zinc-700 bg-zinc-900/40 hover:border-zinc-500 hover:bg-zinc-900/70'
                }`}
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-950 text-rose-400">
                  <Upload className="h-5 w-5" />
                </div>
                <p className="mt-3 text-sm font-semibold text-zinc-100">
                  {selectedFile ? selectedFile.name : 'Drop audio or video file here'}
                </p>
                <p className="mt-1 text-xs text-zinc-400">
                  {selectedFile
                    ? `${isVideo ? 'Video' : 'Audio'} · ${formatFileSize(selectedFile.size)} · Click to replace`
                    : 'MP3, WAV, M4A, MP4, MOV, WEBM · up to 80 MB'}
                </p>
              </div>

              {/* Quick sample loader */}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="text-[11px] text-zinc-500">Try sample reel:</span>
                {REFERENCE_SAMPLES.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => handleLoadSampleVideo(sample.videoUrl, sample.id)}
                    className="inline-flex min-h-[30px] items-center gap-1.5 rounded-md border border-zinc-800 bg-zinc-900/60 px-2.5 py-1 text-[11px] font-medium text-zinc-300 transition-colors hover:border-zinc-600 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <FileVideo className="h-3 w-3 text-rose-400" />
                    {sample.tabLabel.split('(')[0].trim()}
                  </button>
                ))}
              </div>

              {/* Live Preview Player + Active Subtitle Overlay */}
              {previewUrl && (
                <div className="mt-4 overflow-hidden rounded-xl border border-zinc-800 bg-black">
                  {isVideo ? (
                    <div className="relative">
                      <video
                        ref={videoRef}
                        src={previewUrl}
                        controls
                        playsInline
                        onTimeUpdate={(e) => setMediaTime(e.currentTarget.currentTime)}
                        className="aspect-[9/16] max-h-[320px] w-full bg-black object-contain"
                      />
                      {activeCue && (
                        <div className="pointer-events-none absolute inset-x-3 bottom-12 flex justify-center">
                          <div className="max-w-[90%] rounded-md bg-black/85 px-3 py-1.5 text-center text-sm font-semibold text-white shadow-lg">
                            {includeSpeakerLabels && activeCue.speaker && (
                              <span className="mr-1.5 text-rose-300">{activeCue.speaker}:</span>
                            )}
                            {activeCue.text}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-3 p-4">
                      <div className="flex items-center gap-2.5 text-xs font-medium text-zinc-300">
                        <FileAudio className="h-4 w-4 text-rose-400" />
                        <span className="truncate">{selectedFile?.name}</span>
                      </div>
                      <audio
                        ref={audioRef}
                        src={previewUrl}
                        controls
                        onTimeUpdate={(e) => setMediaTime(e.currentTarget.currentTime)}
                        className="w-full"
                      />
                      {activeCue && (
                        <div className="rounded-lg bg-zinc-900/90 px-3 py-2 text-center text-sm font-medium text-zinc-100">
                          {includeSpeakerLabels && activeCue.speaker && (
                            <span className="mr-1.5 font-semibold text-rose-300">
                              {activeCue.speaker}:
                            </span>
                          )}
                          {activeCue.text}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Subtitle Extraction Controls */}
            <div className="mt-5 space-y-4 border-t border-zinc-800/80 pt-5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="subtitle-lang-select" className="block text-xs font-medium text-zinc-400">
                    Subtitle Script
                  </label>
                  <select
                    id="subtitle-lang-select"
                    value={languageMode}
                    onChange={(e) => setLanguageMode(e.target.value)}
                    className="mt-1.5 min-h-[42px] w-full rounded-lg border border-zinc-800 bg-zinc-900/80 px-3 text-xs font-medium text-zinc-100 focus:border-rose-500 focus:outline-none"
                  >
                    {LANGUAGE_MODES.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="subtitle-pacing-select" className="block text-xs font-medium text-zinc-400">
                    Caption Grouping
                  </label>
                  <select
                    id="subtitle-pacing-select"
                    value={captionStyle}
                    onChange={(e) => setCaptionStyle(e.target.value)}
                    className="mt-1.5 min-h-[42px] w-full rounded-lg border border-zinc-800 bg-zinc-900/80 px-3 text-xs font-medium text-zinc-100 focus:border-rose-500 focus:outline-none"
                  >
                    {CAPTION_STYLES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <label className="flex items-center justify-between gap-3 rounded-lg border border-zinc-800/90 bg-zinc-900/50 px-3.5 py-2.5 cursor-pointer">
                <div>
                  <span className="block text-xs font-medium text-zinc-100">
                    Label Different Voices
                  </span>
                  <span className="block text-[11px] text-zinc-400">
                    Detect and prefix speakers as Person 1, Person 2, etc.
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={includeSpeakerLabels}
                  onChange={(e) => setIncludeSpeakerLabels(e.target.checked)}
                  className="h-4 w-4 accent-rose-500 cursor-pointer"
                />
              </label>

              {errorMsg && (
                <div
                  role="alert"
                  className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200"
                >
                  {errorMsg}
                </div>
              )}

              <button
                type="button"
                disabled={!selectedFile || isTranscribing}
                onClick={handleTranscribe}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-rose-600 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isTranscribing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Transcribing Speech & Syncing Subtitles...
                  </>
                ) : (
                  <>
                    <Subtitles className="h-4 w-4" />
                    Extract Subtitles
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right: Synced Subtitle Editor + SRT/VTT/TXT Export */}
          <div className="flex flex-col justify-between rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6 lg:col-span-7">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 pb-4">
                <div>
                  <p className="text-xs font-medium text-rose-400">Synced Subtitle Output</p>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                    <span className="font-display text-base font-semibold text-zinc-50">
                      {cues.length > 0 ? `${cues.length} Subtitle Cues` : 'Ready for Media'}
                    </span>
                    {detectedLanguage && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{detectedLanguage}</span>
                      </>
                    )}
                    {uniqueSpeakers.length > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>
                          {uniqueSpeakers.length} {uniqueSpeakers.length === 1 ? 'Voice' : 'Voices'}
                        </span>
                      </>
                    )}
                    {cues.length > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {formatCompactTimestamp(cues[cues.length - 1].endSec)}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* View switcher */}
                <div
                  role="tablist"
                  aria-label="Subtitle view mode"
                  className="flex items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-950 p-1"
                >
                  {(
                    [
                      { id: 'cues', label: 'Synced Cues' },
                      { id: 'srt', label: '.SRT' },
                      { id: 'text', label: 'Plain Text' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={viewMode === tab.id}
                      onClick={() => setViewMode(tab.id)}
                      className={`min-h-[32px] rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        viewMode === tab.id
                          ? 'bg-zinc-800 text-zinc-50'
                          : 'text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Cue List / SRT / Text */}
              {cues.length === 0 ? (
                <div className="mt-6 flex min-h-[320px] flex-col items-center justify-center rounded-xl border border-zinc-800/80 bg-zinc-950/70 p-8 text-center">
                  <Subtitles className="h-8 w-8 text-zinc-600" />
                  <p className="mt-3 text-sm font-medium text-zinc-200">
                    No subtitles extracted yet
                  </p>
                  <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-zinc-500">
                    Upload an audio or video file on the left (or pick one of the sample reels),
                    choose Hinglish, Hindi, or English, and click Extract Subtitles.
                  </p>
                </div>
              ) : viewMode === 'cues' ? (
                <div className="mt-4 max-h-[400px] space-y-2 overflow-y-auto pr-1">
                  <datalist id="detected-speaker-options">
                    {Array.from(
                      new Set(['Person 1', 'Person 2', 'Person 3', 'Person 4', ...uniqueSpeakers])
                    ).map((sp) => (
                      <option key={sp} value={sp} />
                    ))}
                  </datalist>
                  {cues.map((cue) => {
                    const isActive = activeCue?.id === cue.id;
                    return (
                      <div
                        key={cue.id}
                        className={`flex flex-col gap-2 rounded-xl border p-3 transition-colors sm:flex-row sm:items-center ${
                          isActive
                            ? 'border-rose-500/60 bg-rose-500/10'
                            : 'border-zinc-800/80 bg-zinc-950/80 hover:border-zinc-700'
                        }`}
                      >
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => seekMediaTo(cue.startSec)}
                            title="Jump playback to this subtitle"
                            className="shrink-0 rounded-md border border-zinc-800 bg-zinc-900 px-2 py-1 font-mono text-[11px] tabular-nums text-rose-300 transition-colors hover:border-rose-500/50 hover:text-rose-200 whitespace-nowrap cursor-pointer"
                          >
                            {formatCompactTimestamp(cue.startSec)} → {formatCompactTimestamp(cue.endSec)}
                          </button>
                          <input
                            type="text"
                            list="detected-speaker-options"
                            value={cue.speaker}
                            aria-label={`Speaker label for subtitle cue ${cue.id}`}
                            onChange={(e) => handleCueSpeakerChange(cue.id, e.target.value)}
                            className={`w-24 rounded-md border px-2 py-1 text-[11px] font-semibold focus:outline-none focus:ring-1 focus:ring-rose-500/60 ${getSpeakerToneClasses(cue.speaker)}`}
                          />
                        </div>
                        <input
                          type="text"
                          value={cue.text}
                          aria-label={`Edit subtitle cue ${cue.id}`}
                          onChange={(e) => handleCueTextChange(cue.id, e.target.value)}
                          className="w-full rounded-md bg-transparent px-1.5 py-1 text-sm text-zinc-100 focus:bg-zinc-900 focus:outline-none focus:ring-1 focus:ring-rose-500/50"
                        />
                      </div>
                    );
                  })}
                </div>
              ) : (
                <textarea
                  readOnly
                  rows={15}
                  value={viewMode === 'srt' ? srtText : plainTranscript}
                  aria-label={viewMode === 'srt' ? 'Generated SRT subtitles' : 'Plain transcript text'}
                  className="mt-4 w-full rounded-xl border border-zinc-800 bg-zinc-950 p-4 font-mono text-xs leading-relaxed text-zinc-200 focus:outline-none"
                />
              )}
            </div>

            {/* Export & Studio Handoff Bar */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-800 pt-4">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={cues.length === 0}
                  onClick={() =>
                    triggerDownload(`${baseDownloadName}.srt`, srtText, 'application/x-subrip;charset=utf-8')
                  }
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-950 px-3.5 py-2 text-xs font-medium text-zinc-100 transition-colors hover:border-zinc-500 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5 text-rose-400" />
                  Download .SRT
                </button>

                <button
                  type="button"
                  disabled={cues.length === 0}
                  onClick={() =>
                    triggerDownload(`${baseDownloadName}.vtt`, vttText, 'text/vtt;charset=utf-8')
                  }
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-950 px-3.5 py-2 text-xs font-medium text-zinc-100 transition-colors hover:border-zinc-500 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download .VTT
                </button>

                <button
                  type="button"
                  disabled={cues.length === 0}
                  onClick={handleCopy}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-950 px-3.5 py-2 text-xs font-medium text-zinc-100 transition-colors hover:border-zinc-500 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedState ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy
                    </>
                  )}
                </button>
              </div>

              <button
                type="button"
                disabled={cues.length === 0}
                onClick={() => onSendTranscriptToStudio(plainTranscript)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3.5 py-2 text-xs font-semibold text-rose-200 transition-colors hover:bg-rose-500/20 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
                Load into Voiceover Studio
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
