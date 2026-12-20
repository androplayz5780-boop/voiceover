interface TopNavProps {
  onGenerateClick: () => void;
}

export function TopNav({ onGenerateClick }: TopNavProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-[#050505]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-6">
        <a
          href="#top"
          className="font-display text-xl font-bold tracking-tight text-zinc-50 whitespace-nowrap shrink-0"
        >
          Zaid
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-zinc-400"
        >
          <a
            href="#reference"
            className="py-1 text-zinc-300 transition-colors duration-150 hover:text-zinc-50 hover:underline hover:underline-offset-4 whitespace-nowrap shrink-0"
          >
            Reference
          </a>
          <a
            href="#studio"
            className="py-1 text-zinc-300 transition-colors duration-150 hover:text-zinc-50 hover:underline hover:underline-offset-4 whitespace-nowrap shrink-0"
          >
            Studio
          </a>
          <a
            href="#subtitles"
            className="py-1 text-zinc-300 transition-colors duration-150 hover:text-zinc-50 hover:underline hover:underline-offset-4 whitespace-nowrap shrink-0"
          >
            Subtitles
          </a>
          <a
            href="#claude-mcp"
            className="py-1 text-zinc-300 transition-colors duration-150 hover:text-zinc-50 hover:underline hover:underline-offset-4 whitespace-nowrap shrink-0"
          >
            Claude MCP
          </a>
          <a
            href="#demos"
            className="py-1 text-zinc-300 transition-colors duration-150 hover:text-zinc-50 hover:underline hover:underline-offset-4 whitespace-nowrap shrink-0"
          >
            Voice Reels
          </a>
        </nav>

        <button
          type="button"
          onClick={onGenerateClick}
          className="min-h-[40px] rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-rose-500 active:scale-[0.99] whitespace-nowrap shrink-0 cursor-pointer"
        >
          Open Studio
        </button>
      </div>
    </header>
  );
}
