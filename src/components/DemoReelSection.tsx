import { Download, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { useState } from 'react';
import { DEMO_REELS, type DemoCategory, type DemoReel } from '../data/portfolioData';
import { downloadWavSample, formatTimecode } from '../utils/studioAudio';

interface DemoReelSectionProps {
  activeReelId: string;
  isPlaying: boolean;
  currentSec: number;
  liveBars: number[];
  volume: number;
  speechEnabled: boolean;
  onSelectReel: (reel: DemoReel, autoPlay?: boolean) => void;
  onTogglePlay: (reel: DemoReel) => void;
  onSeek: (reel: DemoReel, targetSec: number) => void;
  onVolumeChange: (val: number) => void;
  onToggleSpeech: () => void;
  onLoadIntoStudio: (reel: DemoReel) => void;
}

const CATEGORIES: DemoCategory[] = ['All', 'Commercial', 'Character', 'Narration', 'Social'];

export function DemoReelSection({
  activeReelId,
  isPlaying,
  currentSec,
  liveBars,
  volume,
  speechEnabled,
  onSelectReel,
  onTogglePlay,
  onSeek,
  onVolumeChange,
  onToggleSpeech,
  onLoadIntoStudio,
}: DemoReelSectionProps) {
  const [filter, setFilter] = useState<DemoCategory>('All');
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const visibleReels =
    filter === 'All' ? DEMO_REELS : DEMO_REELS.filter((r) => r.category === filter);

  const activeReel = DEMO_REELS.find((r) => r.id === activeReelId) || DEMO_REELS[0];
  const progressRatio = activeReel.durationSec > 0 ? currentSec / activeReel.durationSec : 0;

  const handleDownloadWav = async (reel: DemoReel) => {
    setDownloadingId(reel.id);
    try {
      await downloadWavSample(reel);
    } finally {
      window.setTimeout(() => setDownloadingId(null), 500);
    }
  };

  return (
    <section id="demos" className="border-t border-zinc-900 mx-auto max-w-6xl px-6 py-16">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-xl">
          <p className="text-xs font-medium tracking-wide text-rose-400">
            Voice Reels & Saved Scripts
          </p>
          <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-zinc-50 sm:text-4xl text-balance">
            Preview saved voice reels or load any script into the studio
          </h2>
        </div>

        <div
          role="tablist"
          aria-label="Filter voiceover demos by category"
          className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-900/80 p-1"
        >
          {CATEGORIES.map((category) => {
            const active = filter === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(category)}
                className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-zinc-100 text-zinc-950'
                    : 'text-zinc-400 hover:text-zinc-100'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        {/* Track List */}
        <div className="space-y-4 lg:col-span-7">
          {visibleReels.map((reel) => {
            const isSelected = reel.id === activeReel.id;
            const isReelPlaying = isSelected && isPlaying;
            const trackProgress = isSelected ? progressRatio : 0;

            return (
              <div
                key={reel.id}
                className={`rounded-2xl border p-5 transition-colors duration-150 ${
                  isSelected
                    ? 'border-zinc-700 bg-zinc-900/90'
                    : 'border-zinc-800/80 bg-zinc-950 hover:border-zinc-700/80'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4 min-w-0">
                    <button
                      type="button"
                      onClick={() => onTogglePlay(reel)}
                      aria-label={isReelPlaying ? `Pause ${reel.title}` : `Play ${reel.title}`}
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors duration-150 cursor-pointer ${
                        isReelPlaying
                          ? 'bg-rose-600 text-white hover:bg-rose-500'
                          : 'bg-zinc-100 text-zinc-950 hover:bg-white'
                      }`}
                    >
                      {isReelPlaying ? (
                        <Pause className="h-4 w-4 fill-current" />
                      ) : (
                        <Play className="h-4 w-4 translate-x-[1px] fill-current" />
                      )}
                    </button>

                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => onSelectReel(reel, false)}
                        className="text-left font-display text-lg font-semibold tracking-tight text-zinc-50 hover:text-rose-400 transition-colors cursor-pointer"
                      >
                        {reel.title}
                      </button>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-400">
                        <span className="text-zinc-300 font-medium">{reel.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{reel.tone}</span>
                        <span aria-hidden="true">·</span>
                        <span>{reel.micChain}</span>
                      </div>
                    </div>
                  </div>

                  <div className="font-mono text-xs tabular-nums text-zinc-400 whitespace-nowrap shrink-0 pt-1">
                    {isSelected ? formatTimecode(currentSec) : '00:00'} /{' '}
                    {formatTimecode(reel.durationSec)}
                  </div>
                </div>

                {/* Interactive Waveform Scrubber */}
                <div
                  className="mt-5 flex h-12 items-end gap-[3px] select-none"
                  role="slider"
                  tabIndex={0}
                  aria-label={`Seek position for ${reel.title}`}
                  aria-valuemin={0}
                  aria-valuemax={reel.durationSec}
                  aria-valuenow={isSelected ? Math.round(currentSec) : 0}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowRight') {
                      onSeek(reel, Math.min(reel.durationSec, (isSelected ? currentSec : 0) + 2));
                    } else if (e.key === 'ArrowLeft') {
                      onSeek(reel, Math.max(0, (isSelected ? currentSec : 0) - 2));
                    }
                  }}
                >
                  {reel.waveform.map((amp, barIdx) => {
                    const barRatio = (barIdx + 1) / reel.waveform.length;
                    const filled = barRatio <= trackProgress;
                    return (
                      <button
                        key={barIdx}
                        type="button"
                        aria-label={`Jump to ${formatTimecode((barIdx / reel.waveform.length) * reel.durationSec)}`}
                        onClick={() =>
                          onSeek(reel, (barIdx / reel.waveform.length) * reel.durationSec)
                        }
                        className="group flex h-full flex-1 items-end py-0.5 cursor-pointer"
                      >
                        <span
                          className={`block w-full rounded-sm transition-colors duration-100 ${
                            filled
                              ? 'bg-rose-500'
                              : isSelected
                              ? 'bg-zinc-600 group-hover:bg-zinc-400'
                              : 'bg-zinc-800 group-hover:bg-zinc-600'
                          }`}
                          style={{ height: `${Math.round(amp * 100)}%` }}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Active Script Monitor & Studio Controls */}
        <aside className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 lg:col-span-5">
          <div className="flex items-start justify-between gap-4 border-b border-zinc-800 pb-4">
            <div>
              <p className="text-xs font-medium text-rose-400">Active Cue Sheet</p>
              <h3 className="mt-1 font-display text-lg font-semibold text-zinc-50">
                {activeReel.title}
              </h3>
              <p className="mt-0.5 text-xs text-zinc-400">{activeReel.clientSample}</p>
            </div>

            {/* Live Frequency Meter */}
            <div className="flex h-8 items-end gap-[2px] pt-1" aria-hidden="true">
              {liveBars.slice(0, 14).map((lvl, idx) => (
                <span
                  key={idx}
                  className={`w-1 rounded-xs transition-transform duration-75 ${
                    isPlaying ? 'bg-rose-500' : 'bg-zinc-700'
                  }`}
                  style={{
                    height: `${Math.max(18, Math.round((isPlaying ? lvl : 0.14) * 100))}%`,
                  }}
                />
              ))}
            </div>
          </div>

          {/* Audio Controls Bar */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800/80 pb-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label={volume === 0 ? 'Unmute studio monitor' : 'Mute studio monitor'}
                onClick={() => onVolumeChange(volume === 0 ? 0.75 : 0)}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-950 text-zinc-300 hover:text-white cursor-pointer"
              >
                {volume === 0 ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={volume}
                aria-label="Monitor volume"
                onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
                className="h-1.5 w-24 accent-rose-500 cursor-pointer"
              />
            </div>

            <button
              type="button"
              onClick={onToggleSpeech}
              className={`min-h-[36px] rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                speechEnabled
                  ? 'border-rose-500/60 bg-rose-500/15 text-rose-300'
                  : 'border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-zinc-700 hover:text-white'
              }`}
            >
              {speechEnabled ? 'Voice Preview: On' : 'Voice Preview: Off'}
            </button>
          </div>

          {/* Timed Script Lines */}
          <div className="mt-5 space-y-4">
            {activeReel.script.map((cue) => {
              const isCueActive =
                currentSec >= cue.startSec &&
                currentSec < cue.endSec &&
                (isPlaying || currentSec > 0);
              return (
                <button
                  key={cue.startSec}
                  type="button"
                  onClick={() => onSeek(activeReel, cue.startSec)}
                  className={`block w-full rounded-xl border p-3.5 text-left transition-colors duration-150 cursor-pointer ${
                    isCueActive
                      ? 'border-rose-500/50 bg-zinc-950'
                      : 'border-zinc-800/70 bg-zinc-950/60 hover:border-zinc-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span
                      className={`font-medium ${
                        isCueActive ? 'text-rose-400' : 'text-zinc-400'
                      }`}
                    >
                      {cue.direction}
                    </span>
                    <span className="font-mono tabular-nums text-zinc-500 shrink-0">
                      {formatTimecode(cue.startSec)}
                    </span>
                  </div>
                  <p
                    className={`mt-1.5 text-sm leading-relaxed ${
                      isCueActive ? 'text-zinc-50 font-medium' : 'text-zinc-300'
                    }`}
                  >
                    “{cue.line}”
                  </p>
                </button>
              );
            })}
          </div>

          {/* Bottom Actions */}
          <div className="mt-6 flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => handleDownloadWav(activeReel)}
              className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-2 rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-2 text-xs font-medium text-zinc-200 transition-colors duration-150 hover:border-zinc-500 hover:text-white whitespace-nowrap cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              {downloadingId === activeReel.id ? 'Rendering 48kHz WAV...' : 'Download WAV Sample'}
            </button>
            <button
              type="button"
              onClick={() => onLoadIntoStudio(activeReel)}
              className="inline-flex min-h-[40px] flex-1 items-center justify-center rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-rose-500 whitespace-nowrap cursor-pointer"
            >
              Load into Studio
            </button>
          </div>
        </aside>
      </div>
    </section>
  );
}
