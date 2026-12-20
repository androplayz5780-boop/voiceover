import { Check, Copy } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { RATE_TIERS } from '../data/portfolioData';

interface RatesAndBookingSectionProps {
  prefilledNotes: string;
  prefilledCategory: string;
  selectedTierId: string;
  onSelectTier: (tierId: string) => void;
}

interface BookingConfirmation {
  reference: string;
  name: string;
  email: string;
  tierName: string;
  directionMode: string;
  notes: string;
}

export function RatesAndBookingSection({
  prefilledNotes,
  prefilledCategory,
  selectedTierId,
  onSelectTier,
}: RatesAndBookingSectionProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [projectType, setProjectType] = useState('Commercial Spot');
  const [directionMode, setDirectionMode] = useState<'Self-Directed (<24h)' | 'Live Directed (Source-Connect / Cleanfeed)'>('Self-Directed (<24h)');
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<BookingConfirmation | null>(null);
  const [copiedBrief, setCopiedBrief] = useState(false);

  useEffect(() => {
    if (prefilledNotes) {
      setNotes(prefilledNotes);
    }
  }, [prefilledNotes]);

  useEffect(() => {
    if (prefilledCategory) {
      setProjectType(prefilledCategory);
    }
  }, [prefilledCategory]);

  const activeTier = RATE_TIERS.find((t) => t.id === selectedTierId) || RATE_TIERS[0];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!name.trim()) {
      setErrorMsg('Please enter your name or studio contact.');
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg('Please provide a valid email address so Zaid can send audio files.');
      return;
    }
    if (!notes.trim()) {
      setErrorMsg('Include your script, word count, or tone notes so Zaid can prepare a read.');
      return;
    }

    const refCode = `ZD-${String(Math.floor(1000 + Math.random() * 9000))}`;
    setConfirmation({
      reference: refCode,
      name: name.trim(),
      email: email.trim(),
      tierName: activeTier.name,
      directionMode,
      notes: notes.trim(),
    });
  };

  const handleCopyConfirmation = async () => {
    if (!confirmation) return;
    const summary = [
      `Booking Ref: ${confirmation.reference}`,
      `Client: ${confirmation.name} (${confirmation.email})`,
      `Scope: ${confirmation.tierName} · ${projectType}`,
      `Session: ${confirmation.directionMode}`,
      `Brief: ${confirmation.notes}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(summary);
      setCopiedBrief(true);
      window.setTimeout(() => setCopiedBrief(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <section id="rates" className="border-t border-zinc-900 bg-[#050505]">
      <div className="mx-auto max-w-6xl px-6 py-20">
        <div className="max-w-2xl">
          <p className="text-xs font-medium tracking-wide text-rose-400">
            Transparent Studio Rates
          </p>
          <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-zinc-50 sm:text-4xl text-balance">
            Clear buyouts and 24-hour broadcast turnaround
          </h2>
        </div>

        {/* 4 Usage-Tier Rate Cards */}
        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {RATE_TIERS.map((tier) => {
            const isSelected = tier.id === selectedTierId;
            return (
              <div
                key={tier.id}
                className={`flex flex-col justify-between rounded-2xl border p-6 transition-colors duration-150 ${
                  isSelected
                    ? 'border-rose-500/70 bg-zinc-900/90'
                    : 'border-zinc-800 bg-zinc-950'
                }`}
              >
                <div>
                  <div className="text-xs font-medium text-zinc-400">{tier.turnaround}</div>
                  <h3 className="mt-2 font-display text-lg font-semibold text-zinc-50">
                    {tier.name}
                  </h3>
                  <div className="mt-4 flex items-baseline gap-2">
                    <span className="font-display text-3xl font-bold tabular-nums text-zinc-50">
                      {tier.price}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-zinc-400">{tier.unit}</p>
                  <p className="mt-3 border-t border-zinc-800/80 pt-3 text-xs leading-relaxed text-zinc-300">
                    {tier.usage}
                  </p>
                  <ul className="mt-4 space-y-2 text-xs text-zinc-400">
                    {tier.deliverables.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onSelectTier(tier.id);
                    const el = document.getElementById('book');
                    el?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className={`mt-6 min-h-[40px] w-full rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    isSelected
                      ? 'bg-rose-600 text-white hover:bg-rose-500'
                      : 'border border-zinc-800 bg-zinc-900 text-zinc-200 hover:border-zinc-600 hover:text-white'
                  }`}
                >
                  {isSelected ? 'Selected for Session' : 'Select Tier'}
                </button>
              </div>
            );
          })}
        </div>

        {/* Session Booking & Custom Audition Form */}
        <div
          id="book"
          className="mt-16 grid grid-cols-1 gap-10 rounded-2xl border border-zinc-800 bg-zinc-950 p-6 sm:p-10 lg:grid-cols-12"
        >
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <p className="text-xs font-medium text-rose-400">Book Zaid</p>
              <h3 className="mt-2 font-display text-2xl font-semibold tracking-tight text-zinc-50 sm:text-3xl text-balance">
                Request a custom audition or lock a booth slot
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                Send 2–4 lines of your script for a complimentary custom read, or book a live directed session via Source-Connect Standard or Cleanfeed.
              </p>
            </div>

            <div className="mt-8 space-y-3 border-t border-zinc-800/80 pt-6 text-xs text-zinc-400">
              <div className="flex items-center justify-between">
                <span>Selected Scope</span>
                <span className="font-medium text-zinc-100">{activeTier.name}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Base Estimate</span>
                <span className="font-mono font-medium tabular-nums text-rose-400">
                  {activeTier.price}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Studio Timezone</span>
                <span className="font-mono tabular-nums text-zinc-200">GMT / London · Remote</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            {confirmation ? (
              <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-6">
                <div className="flex items-center justify-between gap-4 border-b border-zinc-800 pb-4">
                  <div>
                    <div className="text-xs font-medium text-rose-400">
                      Session Brief Prepared
                    </div>
                    <h4 className="mt-1 font-display text-xl font-semibold text-zinc-50">
                      Thanks, {confirmation.name}
                    </h4>
                  </div>
                  <span className="font-mono text-xs tabular-nums text-zinc-400">
                    {confirmation.reference}
                  </span>
                </div>

                <dl className="mt-4 space-y-2.5 text-sm">
                  <div className="flex justify-between gap-4">
                    <dt className="text-zinc-400">Reply Email</dt>
                    <dd className="text-zinc-100">{confirmation.email}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-zinc-400">Usage Tier</dt>
                    <dd className="text-zinc-100">{confirmation.tierName}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-zinc-400">Direction Mode</dt>
                    <dd className="text-zinc-100">{confirmation.directionMode}</dd>
                  </div>
                  <div className="border-t border-zinc-800 pt-3">
                    <dt className="text-xs text-zinc-400">Attached Script & Notes</dt>
                    <dd className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-zinc-200">
                      {confirmation.notes}
                    </dd>
                  </div>
                </dl>

                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleCopyConfirmation}
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-2 text-xs font-medium text-zinc-200 hover:border-zinc-500 cursor-pointer"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    {copiedBrief ? 'Copied Brief Summary' : 'Copy Brief Summary'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmation(null)}
                    className="min-h-[40px] rounded-lg bg-zinc-100 px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-white cursor-pointer"
                  >
                    Edit or Send Another
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="client-name" className="block text-xs font-medium text-zinc-400">
                      Your Name / Agency
                    </label>
                    <input
                      id="client-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Chen · Northgate Studio"
                      className="mt-1.5 min-h-[44px] w-full rounded-lg border border-zinc-800 bg-zinc-900/70 px-3.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-rose-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="client-email" className="block text-xs font-medium text-zinc-400">
                      Work Email
                    </label>
                    <input
                      id="client-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="alex@studio.com"
                      className="mt-1.5 min-h-[44px] w-full rounded-lg border border-zinc-800 bg-zinc-900/70 px-3.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-rose-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="project-type" className="block text-xs font-medium text-zinc-400">
                      Production Type
                    </label>
                    <select
                      id="project-type"
                      value={projectType}
                      onChange={(e) => setProjectType(e.target.value)}
                      className="mt-1.5 min-h-[44px] w-full rounded-lg border border-zinc-800 bg-zinc-900/70 px-3.5 text-sm text-zinc-100 focus:border-rose-500 focus:outline-none"
                    >
                      <option value="Commercial Spot">Commercial Spot</option>
                      <option value="Character & Gaming">Character & Gaming</option>
                      <option value="Documentary Narration">Documentary Narration</option>
                      <option value="Paid Social / Creator Ad">Paid Social / Creator Ad</option>
                    </select>
                  </div>

                  <div>
                    <span className="block text-xs font-medium text-zinc-400">
                      Session Format
                    </span>
                    <div className="mt-1.5 grid grid-cols-2 gap-2">
                      {(['Self-Directed (<24h)', 'Live Directed (Source-Connect / Cleanfeed)'] as const).map(
                        (mode) => {
                          const active = directionMode === mode;
                          return (
                            <button
                              key={mode}
                              type="button"
                              onClick={() => setDirectionMode(mode)}
                              className={`min-h-[44px] rounded-lg border px-2.5 text-xs font-medium transition-colors truncate cursor-pointer ${
                                active
                                  ? 'border-rose-500/70 bg-rose-500/15 text-rose-200'
                                  : 'border-zinc-800 bg-zinc-900/70 text-zinc-300 hover:border-zinc-700'
                              }`}
                              title={mode}
                            >
                              {mode.startsWith('Self') ? 'Self-Directed' : 'Live Directed'}
                            </button>
                          );
                        }
                      )}
                    </div>
                  </div>
                </div>

                <div>
                  <label htmlFor="brief-notes" className="block text-xs font-medium text-zinc-400">
                    Script Sample, Word Count & Tone Direction
                  </label>
                  <textarea
                    id="brief-notes"
                    rows={4}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Share target tone, deadline, and 2–4 lines if you would like a complimentary custom sample..."
                    className="mt-1.5 w-full rounded-lg border border-zinc-800 bg-zinc-900/70 p-3.5 text-sm leading-relaxed text-zinc-100 placeholder:text-zinc-600 focus:border-rose-500 focus:outline-none"
                  />
                </div>

                {errorMsg && (
                  <p role="alert" className="text-xs font-medium text-rose-400">
                    {errorMsg}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <span className="text-xs text-zinc-400">
                    Custom auditions delivered as unprocessed 48 kHz WAV.
                  </span>
                  <button
                    type="submit"
                    className="min-h-[44px] rounded-lg bg-rose-600 px-6 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-rose-500 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Send Session Request
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
