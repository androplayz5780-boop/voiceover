import { useEffect, useState } from 'react';
import { ClaudeMcpSection } from './components/ClaudeMcpSection';
import { DemoReelSection } from './components/DemoReelSection';
import { SubtitleStudioSection } from './components/SubtitleStudioSection';
import { TopNav } from './components/TopNav';
import { VoiceoverStudioSection } from './components/VoiceoverStudioSection';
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
  DEMO_REELS,
  EARNINGS_2147_TAGGED_SCRIPT,
  GUIDE_19_STEPS_TAGGED_SCRIPT,
  HOOKS_100_TAGGED_SCRIPT,
  PAPA_BLINKIT_TAGGED_SCRIPT,
  PAPA_REDBULL_ORDER_TAGGED_SCRIPT,
  PEHLI_VIDEO_4_STEPS_TAGGED_SCRIPT,
  PHONE_DAY1_TAGGED_SCRIPT,
  PIRATE_TREASURE_TAGGED_SCRIPT,
  REEL_96K_STEPS_TAGGED_SCRIPT,
  SKILL_REEL_TAGGED_SCRIPT,
  SKILL_V2_TAGGED_SCRIPT,
  WINDSOR_IG_ANALYTICS_TAGGED_SCRIPT,
  type DemoReel,
} from './data/portfolioData';
import { studioAudio } from './utils/studioAudio';

export default function App() {
  const [activeReelId, setActiveReelId] = useState<string>(DEMO_REELS[0].id);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentSec, setCurrentSec] = useState<number>(0);
  const [liveBars, setLiveBars] = useState<number[]>(() => new Array(24).fill(0.14));
  const [volume, setVolume] = useState<number>(0.75);
  const [speechEnabled, setSpeechEnabled] = useState<boolean>(false);
  const [loadedScript, setLoadedScript] = useState<{ text: string; version: number } | null>(null);

  useEffect(() => {
    return () => {
      studioAudio.stop();
    };
  }, []);

  const startPlayback = (reel: DemoReel, offset: number) => {
    setActiveReelId(reel.id);
    setIsPlaying(true);
    setCurrentSec(offset);
    studioAudio.start(
      reel,
      offset,
      (sec, bars) => {
        setCurrentSec(sec);
        setLiveBars(bars);
      },
      () => {
        setIsPlaying(false);
        setCurrentSec(0);
      }
    );
  };

  const handleSelectReel = (reel: DemoReel, autoPlay = false) => {
    if (reel.id !== activeReelId) {
      studioAudio.stop();
      setIsPlaying(false);
      setCurrentSec(0);
      setActiveReelId(reel.id);
    }
    if (autoPlay) {
      startPlayback(reel, 0);
    }
  };

  const handleTogglePlay = (reel: DemoReel) => {
    if (reel.id === activeReelId && isPlaying) {
      studioAudio.stop();
      setIsPlaying(false);
      return;
    }
    const resumeFrom =
      reel.id === activeReelId && currentSec < reel.durationSec - 0.5 ? currentSec : 0;
    startPlayback(reel, resumeFrom);
  };

  const handleSeek = (reel: DemoReel, targetSec: number) => {
    const clamped = Math.max(0, Math.min(targetSec, reel.durationSec));
    if (isPlaying && reel.id === activeReelId) {
      startPlayback(reel, clamped);
    } else {
      studioAudio.stop();
      setIsPlaying(false);
      setActiveReelId(reel.id);
      setCurrentSec(clamped);
    }
  };

  const handleVolumeChange = (val: number) => {
    setVolume(val);
    studioAudio.setVolume(val);
  };

  const handleToggleSpeech = () => {
    const next = !speechEnabled;
    setSpeechEnabled(next);
    studioAudio.setVoiceNarration(next);
    if (isPlaying) {
      const active = DEMO_REELS.find((r) => r.id === activeReelId);
      if (active) {
        startPlayback(active, currentSec);
      }
    }
  };

  const handleLoadIntoStudio = (reel: DemoReel) => {
    const formatted =
      reel.id === 'reel-birth-year-prompt'
        ? BIRTH_YEAR_PROMPT_TAGGED_SCRIPT
        : reel.id === 'reel-earnings-2147'
        ? EARNINGS_2147_TAGGED_SCRIPT
        : reel.id === 'reel-day14-nikubaman'
        ? DAY14_NIKUBAMAN_TAGGED_SCRIPT
        : reel.id === 'reel-champak-gravity'
        ? CHAMPAK_GRAVITY_TAGGED_SCRIPT
        : reel.id === 'reel-pehli-video-4steps'
        ? PEHLI_VIDEO_4_STEPS_TAGGED_SCRIPT
        : reel.id === 'reel-papa-redbull-order'
        ? PAPA_REDBULL_ORDER_TAGGED_SCRIPT
        : reel.id === 'reel-claude-windsor-ig'
        ? WINDSOR_IG_ANALYTICS_TAGGED_SCRIPT
        : reel.id === 'reel-pirate-treasure'
        ? PIRATE_TREASURE_TAGGED_SCRIPT
        : reel.id === 'reel-papa-blinkit'
        ? PAPA_BLINKIT_TAGGED_SCRIPT
        : reel.id === 'reel-day10-stakes'
        ? DAY10_STAKES_TAGGED_SCRIPT
        : reel.id === 'reel-96k-5steps'
        ? REEL_96K_STEPS_TAGGED_SCRIPT
        : reel.id === 'reel-day9-sakharam'
        ? DAY9_TAGGED_SCRIPT
        : reel.id === 'reel-100-hooks'
        ? HOOKS_100_TAGGED_SCRIPT
        : reel.id === 'reel-cartoon-skill'
        ? CARTOON_SKILL_TAGGED_SCRIPT
        : reel.id === 'reel-day8-scooty-name'
        ? DAY8_TAGGED_SCRIPT
        : reel.id === 'reel-dekisugi-story'
        ? DEKISUGI_TAGGED_SCRIPT
        : reel.id === 'reel-91k-ai-guide'
        ? AI_91K_GUIDE_TAGGED_SCRIPT
        : reel.id === 'reel-day7-boond'
        ? DAY7_TAGGED_SCRIPT
        : reel.id === 'reel-day6-leaderboard'
        ? DAY6_TAGGED_SCRIPT
        : reel.id === 'reel-19-steps-guide'
        ? GUIDE_19_STEPS_TAGGED_SCRIPT
        : reel.id === 'reel-day5-chai'
        ? DAY5_CHAI_TAGGED_SCRIPT
        : reel.id === 'reel-phone-day1'
        ? PHONE_DAY1_TAGGED_SCRIPT
        : reel.id === 'reel-day1-template'
        ? DAY1_TEMPLATE_TAGGED_SCRIPT
        : reel.id === 'reel-day4-celebration'
        ? DAY4_TAGGED_SCRIPT
        : reel.id === 'reel-skill-v2'
        ? SKILL_V2_TAGGED_SCRIPT
        : reel.id === 'reel-day3-pivot'
        ? DAY3_TAGGED_SCRIPT
        : reel.id === 'reel-skill-tutorial'
        ? SKILL_REEL_TAGGED_SCRIPT
        : reel.id === 'reel-day2-wheel'
        ? DAY2_TAGGED_SCRIPT
        : reel.id === 'reel-scooty-challenge'
        ? DAY1_TAGGED_SCRIPT
        : reel.script
            .map((cue) => `[${cue.direction.split('·')[0].trim().toLowerCase()}] ${cue.line}`)
            .join('\n\n');

    setLoadedScript({ text: formatted, version: Date.now() });
    document.getElementById('studio')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div id="top" className="min-h-screen bg-[#050505] text-zinc-100">
      <TopNav
        onGenerateClick={() => {
          document.getElementById('studio')?.scrollIntoView({ behavior: 'smooth' });
        }}
      />

      <main>
        <VoiceoverStudioSection loadedScript={loadedScript} />

        <SubtitleStudioSection
          onSendTranscriptToStudio={(text) => {
            setLoadedScript({ text, version: Date.now() });
            document.getElementById('studio')?.scrollIntoView({ behavior: 'smooth' });
          }}
        />

        <ClaudeMcpSection
          onLoadScriptFromClaude={(text) => {
            setLoadedScript({ text, version: Date.now() });
            document.getElementById('studio')?.scrollIntoView({ behavior: 'smooth' });
          }}
        />

        <DemoReelSection
          activeReelId={activeReelId}
          isPlaying={isPlaying}
          currentSec={currentSec}
          liveBars={liveBars}
          volume={volume}
          speechEnabled={speechEnabled}
          onSelectReel={handleSelectReel}
          onTogglePlay={handleTogglePlay}
          onSeek={handleSeek}
          onVolumeChange={handleVolumeChange}
          onToggleSpeech={handleToggleSpeech}
          onLoadIntoStudio={handleLoadIntoStudio}
        />
      </main>

      <footer className="border-t border-zinc-900 bg-[#050505]">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-8 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-400">
            <span className="font-display text-sm font-semibold text-zinc-100">Zaid</span>
            <span aria-hidden="true">·</span>
            <span>Voiceover Studio</span>
          </div>

          <div className="flex items-center gap-6 text-xs text-zinc-400">
            <a href="#reference" className="hover:text-zinc-100 transition-colors whitespace-nowrap">
              Reference
            </a>
            <a href="#studio" className="hover:text-zinc-100 transition-colors whitespace-nowrap">
              Studio
            </a>
            <a href="#subtitles" className="hover:text-zinc-100 transition-colors whitespace-nowrap">
              Subtitles
            </a>
            <a href="#claude-mcp" className="hover:text-zinc-100 transition-colors whitespace-nowrap">
              Claude MCP
            </a>
            <a href="#demos" className="hover:text-zinc-100 transition-colors whitespace-nowrap">
              Voice Reels
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
