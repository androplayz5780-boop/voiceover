import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  Plug,
  RefreshCw,
  Send,
  Sparkles,
  Terminal,
  Volume2,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';

interface ClaudeMcpSectionProps {
  onLoadScriptFromClaude: (scriptText: string) => void;
}

interface McpActivityItem {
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

const MCP_TOOLS_SUMMARY = [
  {
    name: 'list_voices_and_tags',
    desc: 'Lists all 7 studio voices, emotion tones, intensity levels, tempo range, and supported bracketed delivery tags.',
  },
  {
    name: 'list_sample_scripts',
    desc: 'Searches and retrieves proven viral Hinglish scripts so Claude matches your exact hook style & cadence.',
  },
  {
    name: 'list_studio_activity',
    desc: 'Reads recent automation feed items (voiceovers, subtitles, queued scripts) and their IDs.',
  },
  {
    name: 'push_script_to_studio',
    desc: 'Pushes a freshly written tagged script into the studio automation feed for 1-click loading.',
  },
  {
    name: 'generate_voiceover',
    desc: 'Synthesizes a 44.1 kHz WAV Hinglish/Hindi voiceover with emotionTone, emotionIntensity, tempo, and co-speaker routing.',
  },
  {
    name: 'extract_subtitles',
    desc: 'Transcribes sample reels, public HTTPS media URLs, or base64 clips with Person 1 / Person 2 speaker detection and .SRT/.VTT output.',
  },
  {
    name: 'delete_studio_activity',
    desc: 'Deletes one activity entry or clears history/artifacts. Destructive action — requires confirm: true.',
  },
] as const;

export function ClaudeMcpSection({ onLoadScriptFromClaude }: ClaudeMcpSectionProps) {
  const [setupTab, setSetupTab] = useState<'claude-ai' | 'cli' | 'json'>('json');
  const [customBaseUrl, setCustomBaseUrl] = useState<string>('');
  const [localAppDir, setLocalAppDir] = useState<string>(
    'C:\\Users\\PC\\Documents\\Codex\\2026-12-20\\th\\work\\voiceover-app'
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isTesting, setIsTesting] = useState<boolean>(false);
  const [testStatus, setTestStatus] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const [activityItems, setActivityItems] = useState<McpActivityItem[]>([]);
  const [authRequired, setAuthRequired] = useState<boolean>(false);
  const [isRefreshingFeed, setIsRefreshingFeed] = useState<boolean>(false);

  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const isAiStudioPreviewProxy =
    origin.includes('ais-dev-') || origin.includes('ais-pre-');

  const resolvedBaseOrigin = useMemo(() => {
    const trimmed = customBaseUrl.trim().replace(/\/+$/, '').replace(/\/mcp$/i, '');
    if (trimmed && /^https?:\/\//i.test(trimmed)) {
      return trimmed;
    }
    return origin;
  }, [customBaseUrl, origin]);

  const mcpUrl = `${resolvedBaseOrigin}/mcp`;

  const cliCommand = useMemo(
    () => `claude mcp add --transport http zaid-voiceover ${mcpUrl}`,
    [mcpUrl]
  );

  const desktopJson = useMemo(() => {
    const trimmed = localAppDir.trim().replace(/[\\/]+$/, '');
    const isWindowsPath = /^[a-zA-Z]:\\/.test(trimmed) || trimmed.includes('\\');
    const sep = isWindowsPath ? '\\' : '/';
    const entryPath = trimmed
      ? `${trimmed}${sep}mcp-desktop.ts`
      : '/ABSOLUTE/PATH/TO/APP/mcp-desktop.ts';

    return JSON.stringify(
      {
        mcpServers: {
          'zaid-voiceover': {
            command: isWindowsPath ? 'npx.cmd' : 'npx',
            args: ['tsx', entryPath],
            env: {
              STUDIO_API_URL: 'http://127.0.0.1:3000',
            },
          },
        },
      },
      null,
      2
    );
  }, [localAppDir]);

  const fetchActivity = useCallback(async () => {
    setIsRefreshingFeed(true);
    try {
      const res = await fetch('/api/mcp/activity');
      if (!res.ok) return;
      const data = (await res.json()) as {
        authRequired?: boolean;
        items?: McpActivityItem[];
      };
      setAuthRequired(Boolean(data.authRequired));
      setActivityItems(Array.isArray(data.items) ? data.items : []);
    } catch {
      // Ignore transient polling failures
    } finally {
      setIsRefreshingFeed(false);
    }
  }, []);

  useEffect(() => {
    void fetchActivity();
    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') {
        void fetchActivity();
      }
    }, 12000);
    return () => clearInterval(interval);
  }, [fetchActivity]);

  const copyText = async (id: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setTestStatus({
        ok: false,
        message: 'Clipboard blocked in browser. Select and copy the MCP link manually.',
      });
    }
  };

  const handleTestConnection = async () => {
    setIsTesting(true);
    setTestStatus(null);
    try {
      const initRes = await fetch('/mcp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json, text/event-stream',
        },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: 1,
          method: 'initialize',
          params: {
            protocolVersion: '2025-03-26',
            capabilities: {},
            clientInfo: { name: 'studio-self-test', version: '1.0.0' },
          },
        }),
      });

      if (initRes.status === 401) {
        setTestStatus({
          ok: true,
          message:
            'MCP endpoint is online and protected by your MCP_AUTH_TOKEN Bearer secret.',
        });
        return;
      }

      if (!initRes.ok) {
        throw new Error(`MCP initialize returned HTTP ${initRes.status}`);
      }

      const initData = (await initRes.json()) as {
        result?: { protocolVersion?: string; serverInfo?: { name?: string } };
      };

      const toolsRes = await fetch('/mcp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json, text/event-stream',
        },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: 2,
          method: 'tools/list',
          params: {},
        }),
      });

      const toolsData = (await toolsRes.json()) as {
        result?: { tools?: Array<{ name: string }> };
      };
      const toolCount = toolsData.result?.tools?.length ?? 0;

      setTestStatus({
        ok: true,
        message: `Local /mcp handler verified · Protocol ${initData.result?.protocolVersion ?? '2025-03-26'} · ${toolCount} MCP tools ready.${isAiStudioPreviewProxy && !customBaseUrl.trim() ? ' Deploy this app to Cloud Run for external Claude.ai access.' : ''}`,
      });
    } catch (err) {
      setTestStatus({
        ok: false,
        message: err instanceof Error ? err.message : 'Unable to reach /mcp endpoint.',
      });
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <section id="claude-mcp" className="border-t border-zinc-900 bg-[#050505] py-14 sm:py-16">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col gap-3 border-b border-zinc-900 pb-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-medium text-rose-400">
              Claude Automation · Streamable HTTP MCP
            </p>
            <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-zinc-50 sm:text-3xl text-balance">
              Connect This Studio Directly to Claude
            </h2>
          </div>
          <p className="max-w-md text-xs leading-relaxed text-zinc-400">
            Connect via Streamable HTTP MCP so Claude can write tagged Hinglish scripts, generate
            44.1 kHz voiceovers, and extract multi-speaker subtitles automatically.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 items-stretch">
          {/* Left: MCP Link + Deployment / Tunnel Guidance */}
          <div className="flex flex-col justify-between rounded-2xl border border-zinc-800 bg-zinc-950 p-6 lg:col-span-6">
            <div>
              {isAiStudioPreviewProxy && !customBaseUrl.trim() && (
                <div className="mb-4 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3.5 text-xs leading-relaxed text-amber-100">
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                    <div>
                      <p className="font-semibold text-amber-200">
                        Why Claude.ai cannot reach preview URLs directly
                      </p>
                      <p className="mt-1 text-amber-100/90">
                        AI Studio preview domains (<span className="font-mono">ais-dev-*</span> and{' '}
                        <span className="font-mono">ais-pre-*</span>) sit behind Google’s sign-in
                        cookie gate (<span className="font-mono">302 → __cookie_check.html</span>), so
                        Claude’s cloud servers see a redirect page instead of the MCP server.
                      </p>
                      <p className="mt-1.5 font-medium text-amber-200">
                        To connect Claude.ai: click <strong>Deploy</strong> in AI Studio (Cloud Run)
                        and paste your deployed URL below—or run locally with an HTTPS tunnel.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between gap-3">
                <label htmlFor="mcp-deployed-url" className="text-xs font-medium text-zinc-300">
                  Deployed / Public Base URL (optional override)
                </label>
                <span className="text-[11px] font-medium text-zinc-400">
                  {authRequired ? 'Bearer Token Protected' : 'Streamable HTTP'}
                </span>
              </div>

              <input
                id="mcp-deployed-url"
                type="url"
                value={customBaseUrl}
                onChange={(e) => setCustomBaseUrl(e.target.value)}
                placeholder="https://your-deployed-app.run.app (or leave empty for current origin)"
                className="mt-1.5 min-h-[40px] w-full rounded-lg border border-zinc-800 bg-zinc-900/70 px-3 font-mono text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-rose-500 focus:outline-none"
              />

              <div className="mt-3 flex items-center justify-between gap-3">
                <span className="text-xs font-medium text-zinc-300">MCP Server Endpoint Link</span>
              </div>

              <div className="mt-1.5 flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/70 p-2 pl-3.5">
                <Plug className="h-4 w-4 shrink-0 text-rose-400" />
                <code className="min-w-0 flex-1 truncate font-mono text-xs text-zinc-100">
                  {mcpUrl}
                </code>
                <button
                  type="button"
                  onClick={() => copyText('mcp-url', mcpUrl)}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-rose-500 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedId === 'mcp-url' ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy Link
                    </>
                  )}
                </button>
              </div>

              {/* Setup Method Switcher */}
              <div className="mt-5">
                <div
                  role="tablist"
                  aria-label="Claude connection method"
                  className="grid grid-cols-3 gap-1 rounded-lg border border-zinc-800 bg-zinc-900/60 p-1"
                >
                  {(
                    [
                      { id: 'claude-ai', label: 'Claude.ai / Deployed' },
                      { id: 'cli', label: 'Claude Code CLI' },
                      { id: 'json', label: 'JSON / Local' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={setupTab === tab.id}
                      onClick={() => setSetupTab(tab.id)}
                      className={`min-h-[34px] rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                        setupTab === tab.id
                          ? 'bg-zinc-800 text-zinc-50'
                          : 'text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {setupTab === 'claude-ai' && (
                  <div className="mt-3 space-y-2 rounded-xl border border-zinc-800/80 bg-zinc-900/35 p-4 text-xs leading-relaxed text-zinc-300">
                    <p>
                      <span className="font-semibold text-zinc-100">1.</span> Click{' '}
                      <span className="font-medium text-zinc-100">Deploy</span> in AI Studio to
                      publish to Cloud Run (or run locally with{' '}
                      <span className="font-mono text-zinc-200">
                        cloudflared tunnel --url http://localhost:3000
                      </span>
                      ) so there is no Google cookie wall.
                    </p>
                    <p>
                      <span className="font-semibold text-zinc-100">2.</span> Paste your deployed
                      base URL above, copy the <span className="font-mono text-rose-300">/mcp</span>{' '}
                      link, and add it in{' '}
                      <span className="font-medium text-zinc-100">
                        Claude.ai → Settings → Connectors → Add custom connector
                      </span>
                      .
                    </p>
                    <p>
                      <span className="font-semibold text-zinc-100">3.</span> Ask Claude:{' '}
                      <span className="italic text-zinc-200">
                        “Write a Hinglish reel hook in Zaid’s style and call generate_voiceover.”
                      </span>
                    </p>
                  </div>
                )}

                {setupTab === 'cli' && (
                  <div className="mt-3 rounded-xl border border-zinc-800/80 bg-zinc-900/35 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-200">
                        <Terminal className="h-3.5 w-3.5 text-rose-400" />
                        Run against deployed or localhost URL
                      </span>
                      <button
                        type="button"
                        onClick={() => copyText('cli', cliCommand)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-rose-300 hover:text-rose-200 cursor-pointer"
                      >
                        {copiedId === 'cli' ? 'Copied' : 'Copy Command'}
                      </button>
                    </div>
                    <pre className="mt-2.5 overflow-x-auto rounded-lg border border-zinc-800 bg-black/70 p-3 font-mono text-[11px] text-zinc-200">
                      {cliCommand}
                    </pre>
                  </div>
                )}

                {setupTab === 'json' && (
                  <div className="mt-3 rounded-xl border border-zinc-800/80 bg-zinc-900/35 p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-zinc-200">
                        claude_desktop_config.json
                      </span>
                      <button
                        type="button"
                        onClick={() => copyText('json', desktopJson)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-rose-300 hover:text-rose-200 cursor-pointer"
                      >
                        {copiedId === 'json' ? 'Copied' : 'Copy JSON'}
                      </button>
                    </div>
                    <div>
                      <label
                        htmlFor="mcp-local-dir"
                        className="block text-[11px] font-medium text-zinc-400"
                      >
                        Local project folder path
                      </label>
                      <input
                        id="mcp-local-dir"
                        type="text"
                        value={localAppDir}
                        onChange={(e) => setLocalAppDir(e.target.value)}
                        placeholder="C:\path\to\voiceover-app"
                        className="mt-1 min-h-[36px] w-full rounded-lg border border-zinc-800 bg-black/70 px-3 font-mono text-[11px] text-zinc-100 placeholder:text-zinc-600 focus:border-rose-500 focus:outline-none"
                      />
                    </div>
                    <pre className="overflow-x-auto rounded-lg border border-zinc-800 bg-black/70 p-3 font-mono text-[11px] leading-relaxed text-zinc-200">
                      {desktopJson}
                    </pre>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-5 space-y-3 border-t border-zinc-800/80 pt-4">
              {testStatus && (
                <div
                  role="status"
                  className={`rounded-lg border px-3.5 py-2.5 text-xs ${
                    testStatus.ok
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                      : 'border-rose-500/40 bg-rose-500/10 text-rose-200'
                  }`}
                >
                  {testStatus.message}
                </div>
              )}

              <button
                type="button"
                disabled={isTesting}
                onClick={handleTestConnection}
                className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2 text-xs font-semibold text-zinc-100 transition-colors hover:border-zinc-500 hover:bg-zinc-800 disabled:opacity-50 whitespace-nowrap cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5 text-rose-400" />
                {isTesting ? 'Testing MCP Handshake...' : 'Verify MCP Endpoint'}
              </button>
            </div>
          </div>

          {/* Right: MCP Tools + Live Claude Automation Feed */}
          <div className="flex flex-col justify-between rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6 lg:col-span-6">
            <div>
              <div className="flex items-center justify-between gap-3 border-b border-zinc-800 pb-4">
                <div>
                  <p className="text-xs font-medium text-rose-400">Available Automation Tools</p>
                  <h3 className="mt-0.5 font-display text-base font-semibold text-zinc-50">
                    7 MCP Tools · Prompts &amp; Studio Feed
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => void fetchActivity()}
                  disabled={isRefreshingFeed}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-1 text-xs font-medium text-zinc-300 transition-colors hover:border-zinc-600 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RefreshCw className={`h-3 w-3 ${isRefreshingFeed ? 'animate-spin' : ''}`} />
                  Sync Feed
                </button>
              </div>

              <div className="mt-4 space-y-2">
                {MCP_TOOLS_SUMMARY.map((tool) => (
                  <div
                    key={tool.name}
                    className="rounded-xl border border-zinc-800/80 bg-zinc-950/70 px-3.5 py-2.5"
                  >
                    <p className="font-mono text-xs font-semibold text-rose-300">{tool.name}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-zinc-400">{tool.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Claude Activity */}
            <div className="mt-5 border-t border-zinc-800 pt-4">
              <p className="text-xs font-medium text-zinc-300">Recent Runs from Claude</p>

              {activityItems.length === 0 ? (
                <p className="mt-2 rounded-xl border border-zinc-800/70 bg-zinc-950/60 p-3.5 text-xs leading-relaxed text-zinc-500">
                  Once connected in Claude, any voiceover audio, extracted subtitles, or pushed
                  scripts created by Claude will appear here for instant playback and 1-click loading.
                </p>
              ) : (
                <div className="mt-2.5 max-h-[220px] space-y-2.5 overflow-y-auto pr-1">
                  {activityItems.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl border border-zinc-800 bg-zinc-950 p-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-xs font-semibold text-zinc-100">{item.title}</p>
                          <p className="text-[11px] text-zinc-400">{item.summary}</p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          {item.artifactUrl && (
                            <a
                              href={item.artifactUrl}
                              download
                              className="inline-flex min-h-[30px] items-center gap-1 rounded-md border border-zinc-700 bg-zinc-900 px-2.5 py-1 text-[11px] font-medium text-zinc-200 hover:border-zinc-500 whitespace-nowrap"
                            >
                              <Download className="h-3 w-3 text-rose-400" />
                              WAV
                            </a>
                          )}
                          {item.srtUrl && (
                            <a
                              href={item.srtUrl}
                              download
                              className="inline-flex min-h-[30px] items-center gap-1 rounded-md border border-zinc-700 bg-zinc-900 px-2.5 py-1 text-[11px] font-medium text-zinc-200 hover:border-zinc-500 whitespace-nowrap"
                            >
                              <Download className="h-3 w-3 text-rose-400" />
                              SRT
                            </a>
                          )}
                          {item.script && (
                            <button
                              type="button"
                              onClick={() => onLoadScriptFromClaude(item.script!)}
                              className="inline-flex min-h-[30px] items-center gap-1 rounded-md border border-rose-500/40 bg-rose-500/10 px-2.5 py-1 text-[11px] font-semibold text-rose-200 hover:bg-rose-500/20 whitespace-nowrap cursor-pointer"
                            >
                              <Send className="h-3 w-3" />
                              Load Script
                            </button>
                          )}
                        </div>
                      </div>
                      {item.artifactUrl && (
                        <div className="mt-2.5 flex items-center gap-2">
                          <Volume2 className="h-3.5 w-3.5 shrink-0 text-rose-400" />
                          <audio controls src={item.artifactUrl} className="h-8 w-full" />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
