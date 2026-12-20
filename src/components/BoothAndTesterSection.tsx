import { Mic } from 'lucide-react';
import { useState } from 'react';
import { BOOTH_SPECS, STUDIO_IMAGES } from '../data/portfolioData';

interface BoothAndTesterSectionProps {
  onSendScriptToBooking: (scriptText: string, tone: string) => void;
}

const PRESET_SCRIPTS = [
  {
    label: '15s Launch Hook',
    tone: 'Natural Gen-Z',
    text: 'Forget specs on a spreadsheet. Open the lid, drop into the mix, and hear every room layer in real time. Built for late-night sessions.',
  },
  {
    label: 'Game Briefing',
    tone: 'Urgent Character',
    text: 'Squad Three, check your thermal feed. The eastern relay just went offline and we have ninety seconds before the storm wall hits.',
  },
  {
    label: 'Documentary Intro',
    tone: 'Calm Documentary',
    text: 'Before radar or satellite telemetry, mariners read the swell by color alone—listening to shifts in wind long before land appeared.',
  },
] as const;

const DIRECTIONS = ['Natural Gen-Z', 'Crisp Broadcast', 'Urgent Character', 'Calm Documentary'] as const;

export function BoothAndTesterSection({ onSendScriptToBooking }: BoothAndTesterSectionProps) {
  const [boothImageFailed, setBoothImageFailed] = useState(false);
  const [scriptText, setScriptText] = useState<string>(PRESET_SCRIPTS[0].text);
  const [selectedDirection, setSelectedDirection] = useState<string>('Natural Gen-Z');
  const [wpm, setWpm] = useState<number>(150);

  const words = scriptText.trim() ? scriptText.trim().split(/\s+/).length : 0;
  const estSeconds = words > 0 ? Math.max(1, (words / wpm) * 60) : 0;

  return (
    <section id="booth" className="border-t border-zinc-900 bg-[#050505]">
      <div className="mx-auto max-w-6xl px-6 py-20">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-stretch">
          {/* Left: Studio Booth Visual & Signal Chain */}
          <div className="flex flex-col justify-between rounded-2xl border border-zinc-800 bg-zinc-950 p-6 lg:col-span-6">
            <div>
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-zinc-800/80 bg-zinc-900">
                {!boothImageFailed ? (
                  <img
                    src={STUDIO_IMAGES.boothChain}
                    alt="Neumann large-diaphragm condenser microphone and Apollo Twin interface inside Zaid's acoustic vocal booth"
                    referrerPolicy="no-referrer"
                    onError={() => setBoothImageFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-zinc-900 to-zinc-950 p-6 text-center">
                    <Mic className="h-8 w-8 text-rose-400" />
                    <span className="font-display text-lg font-medium text-zinc-200">
                      Treated Acoustic Booth · Neumann TLM 103
                    </span>
                  </div>
                )}
              </div>

              <div className="mt-6">
                <p className="text-xs font-medium text-rose-400">Broadcast Signal Chain</p>
                <h2 className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-zinc-50">
                  Zero room bleed, ready for agency mix
                </h2>
              </div>
            </div>

            <dl className="mt-6 divide-y divide-zinc-800/80 border-t border-zinc-800/80 text-sm">
              {BOOTH_SPECS.map((spec) => (
                <div
                  key={spec.label}
                  className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                >
                  <dt className="text-zinc-400">{spec.label}</dt>
                  <dd className="font-medium text-zinc-100 sm:text-right">{spec.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Right: Interactive Script Timing & Direction Prep */}
          <div className="flex flex-col justify-between rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6 lg:col-span-6">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-rose-400">Audition Script Pacer</p>
                  <h3 className="mt-1 font-display text-2xl font-semibold tracking-tight text-zinc-50">
                    Test copy runtime before booking
                  </h3>
                </div>
              </div>

              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                Paste your spot copy or try a template below to check exact runtime at Zaid’s pacing and attach it directly to a session brief.
              </p>

              {/* Preset Buttons */}
              <div className="mt-5 flex flex-wrap gap-2">
                {PRESET_SCRIPTS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setScriptText(preset.text);
                      setSelectedDirection(preset.tone);
                    }}
                    className="min-h-[36px] rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:border-zinc-600 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Load: {preset.label}
                  </button>
                ))}
              </div>

              {/* Direction Selector */}
              <div className="mt-5">
                <span className="block text-xs font-medium text-zinc-400">Vocal Direction</span>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {DIRECTIONS.map((dir) => {
                    const active = selectedDirection === dir;
                    return (
                      <button
                        key={dir}
                        type="button"
                        onClick={() => setSelectedDirection(dir)}
                        className={`min-h-[40px] rounded-lg border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap truncate cursor-pointer ${
                          active
                            ? 'border-rose-500/70 bg-rose-500/15 text-rose-200'
                            : 'border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-zinc-700'
                        }`}
                      >
                        {dir}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Script Input */}
              <div className="mt-5">
                <label htmlFor="pacer-script" className="block text-xs font-medium text-zinc-400">
                  Your Audition Copy
                </label>
                <textarea
                  id="pacer-script"
                  rows={5}
                  value={scriptText}
                  onChange={(e) => setScriptText(e.target.value)}
                  placeholder="Paste lines here to calculate broadcast timing..."
                  className="mt-2 w-full rounded-xl border border-zinc-800 bg-zinc-950 p-3.5 text-sm leading-relaxed text-zinc-100 placeholder:text-zinc-600 focus:border-rose-500 focus:outline-none"
                />
              </div>

              {/* Pace Slider */}
              <div className="mt-4 flex items-center justify-between gap-4">
                <label htmlFor="wpm-slider" className="text-xs font-medium text-zinc-400">
                  Delivery Pace ({wpm} WPM)
                </label>
                <input
                  id="wpm-slider"
                  type="range"
                  min={120}
                  max={185}
                  step={5}
                  value={wpm}
                  onChange={(e) => setWpm(Number(e.target.value))}
                  className="h-1.5 w-40 accent-rose-500 cursor-pointer"
                />
              </div>
            </div>

            {/* Output Metrics + CTA */}
            <div className="mt-6 flex flex-col gap-4 border-t border-zinc-800 pt-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-6">
                <div>
                  <div className="text-xs text-zinc-400">Word Count</div>
                  <div className="font-mono text-lg font-medium tabular-nums text-zinc-50">
                    {words}
                  </div>
                </div>
                <div className="h-8 w-px bg-zinc-800" aria-hidden="true" />
                <div>
                  <div className="text-xs text-zinc-400">Est. Runtime</div>
                  <div className="font-mono text-lg font-medium tabular-nums text-rose-400">
                    {estSeconds.toFixed(1)}s
                  </div>
                </div>
              </div>

              <button
                type="button"
                disabled={words === 0}
                onClick={() => onSendScriptToBooking(scriptText, selectedDirection)}
                className="min-h-[44px] rounded-lg bg-zinc-100 px-5 py-2.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Attach Script to Booking
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
