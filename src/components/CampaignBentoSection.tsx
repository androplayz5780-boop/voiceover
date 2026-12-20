import { ArrowUpRight, Play, Volume2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  CAMPAIGN_PROJECTS,
  DEMO_REELS,
  TESTIMONIALS,
  type CampaignProject,
  type DemoReel,
} from '../data/portfolioData';

interface CampaignBentoSectionProps {
  onPlayLinkedReel: (reel: DemoReel) => void;
}

export function CampaignBentoSection({ onPlayLinkedReel }: CampaignBentoSectionProps) {
  const [selectedProject, setSelectedProject] = useState<CampaignProject | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!selectedProject) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedProject(null);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [selectedProject]);

  const handleImageError = (id: string) => {
    setFailedImages((prev) => ({ ...prev, [id]: true }));
  };

  const handlePlayProjectAudio = (project: CampaignProject) => {
    const reel = DEMO_REELS.find((r) => r.id === project.linkedReelId);
    if (reel) {
      onPlayLinkedReel(reel);
    }
    setSelectedProject(null);
  };

  return (
    <section id="credits" className="border-t border-zinc-900 bg-[#050505]">
      <div className="mx-auto max-w-6xl px-6 py-20">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-medium tracking-wide text-rose-400">
              Selected Credits
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-zinc-50 sm:text-4xl text-balance">
              Campaigns shipped from the booth
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-zinc-400">
            Click any production tile to inspect vocal direction notes, recording specs, and measurable campaign outcomes.
          </p>
        </div>

        {/* Dynamic Bento Grid */}
        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3 md:auto-rows-[260px]">
          {CAMPAIGN_PROJECTS.map((project, idx) => {
            const isFeatured = idx === 0;
            const hasImage = Boolean(project.imagePath) && !failedImages[project.id];

            return (
              <button
                key={project.id}
                type="button"
                onClick={() => setSelectedProject(project)}
                className={`group relative flex flex-col justify-end overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900 text-left transition-colors duration-200 hover:border-zinc-600 cursor-pointer ${
                  isFeatured ? 'md:col-span-2 md:row-span-2 min-h-[320px]' : 'min-h-[240px]'
                }`}
              >
                {hasImage ? (
                  <>
                    <img
                      src={project.imagePath}
                      alt={project.imageAlt || project.title}
                      referrerPolicy="no-referrer"
                      onError={() => handleImageError(project.id)}
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/15" />
                  </>
                ) : (
                  <div className="absolute inset-0 flex flex-col justify-between bg-gradient-to-br from-zinc-900 via-zinc-950 to-zinc-900 p-6">
                    <div className="flex items-center justify-between text-zinc-500">
                      <Volume2 className="h-5 w-5 text-rose-400" />
                      <span className="font-mono text-xs tabular-nums">{project.duration}</span>
                    </div>
                  </div>
                )}

                <div className="relative z-10 p-6">
                  <div className="flex items-center gap-2 text-xs text-zinc-300">
                    <span>{project.client}</span>
                    <span aria-hidden="true">·</span>
                    <span>{project.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{project.year}</span>
                  </div>
                  <div className="mt-2 flex items-end justify-between gap-4">
                    <h3 className="font-display text-xl font-semibold tracking-tight text-zinc-50 sm:text-2xl">
                      {project.title}
                    </h3>
                    <ArrowUpRight className="h-5 w-5 shrink-0 text-zinc-300 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-rose-400" />
                  </div>
                  {isFeatured && (
                    <p className="mt-2 max-w-xl text-sm leading-relaxed text-zinc-300">
                      {project.summary}
                    </p>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Adjacent Client Outcomes (Claim-to-Proof Adjacency) */}
        <div className="mt-12 grid grid-cols-1 gap-6 border-t border-zinc-800/80 pt-10 md:grid-cols-2">
          {TESTIMONIALS.map((item) => (
            <blockquote
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-zinc-800/80 bg-zinc-950 p-6"
            >
              <p className="text-base leading-relaxed text-zinc-200">“{item.quote}”</p>
              <footer className="mt-6 flex flex-col gap-1 border-t border-zinc-800/70 pt-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="text-sm font-semibold text-zinc-100">{item.author}</div>
                  <div className="text-xs text-zinc-400">
                    {item.role} · {item.organization}
                  </div>
                </div>
                <div className="text-xs font-medium text-rose-400">{item.outcome}</div>
              </footer>
            </blockquote>
          ))}
        </div>
      </div>

      {/* Fullscreen Project Lightbox Modal */}
      {selectedProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          onClick={() => setSelectedProject(null)}
        >
          <div
            className="relative w-full max-w-3xl overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Close project details"
              onClick={() => setSelectedProject(null)}
              className="absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-zinc-700 bg-zinc-900/90 text-zinc-200 transition-colors hover:bg-zinc-800 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            {selectedProject.imagePath && !failedImages[selectedProject.id] && (
              <div className="relative h-64 w-full bg-zinc-900 sm:h-80">
                <img
                  src={selectedProject.imagePath}
                  alt={selectedProject.imageAlt || selectedProject.title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-transparent" />
              </div>
            )}

            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                <span className="text-rose-400 font-medium">{selectedProject.client}</span>
                <span aria-hidden="true">·</span>
                <span>{selectedProject.category}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{selectedProject.duration}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{selectedProject.year}</span>
              </div>

              <h3
                id="project-modal-title"
                className="mt-2 font-display text-2xl font-semibold tracking-tight text-zinc-50 sm:text-3xl"
              >
                {selectedProject.title}
              </h3>

              <p className="mt-3 text-sm leading-relaxed text-zinc-300">
                {selectedProject.summary}
              </p>

              <div className="mt-6 grid grid-cols-1 gap-4 border-t border-zinc-800 pt-5 sm:grid-cols-2">
                <div>
                  <div className="text-xs font-medium text-zinc-400">Vocal Direction</div>
                  <p className="mt-1 text-sm text-zinc-200">{selectedProject.directionNote}</p>
                </div>
                <div>
                  <div className="text-xs font-medium text-zinc-400">Production Outcome</div>
                  <p className="mt-1 text-sm text-zinc-200">{selectedProject.outcome}</p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-zinc-800 pt-5">
                <div className="font-mono text-xs text-zinc-400">
                  Deliverable: {selectedProject.deliverable}
                </div>
                <button
                  type="button"
                  onClick={() => handlePlayProjectAudio(selectedProject)}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-rose-500 whitespace-nowrap cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  Play Linked Reel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
