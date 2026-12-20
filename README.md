# Zaid Voiceover & Subtitle Studio — Claude Desktop MCP Setup

This app is a **React + Vite + Express (TypeScript)** studio featuring:
- A tagged Hinglish/Hindi/English **Voiceover Studio** (Gemini TTS, dual-speaker dialogue, overall **Emotion Tone** & **Intensity** controls).
- A multi-speaker **Subtitle Extractor** (`.SRT` / `.VTT` output).
- An official **`@modelcontextprotocol/sdk` MCP server** available in two modes:
  1. **Local stdio mode for Claude Desktop** (`npm run mcp` → `mcp-desktop.ts`)
  2. **Streamable HTTP mode** mounted on the running app server at `/mcp` (and `/api/mcp`)

Every MCP tool validates inputs with **Zod** and calls the app's server-side Express API routes.

---

## Exposed Server-Side API Routes & MCP Tools

Only these 7 studio actions are exposed:

| MCP Tool | Server-Side API Route | Type | Notes |
| --- | --- | --- | --- |
| `list_voices_and_tags` | `GET /api/studio/options` | Read-only | Lists voices, emotion tones, intensities, tempo limits, sample IDs, and tags |
| `list_sample_scripts` | `GET /api/studio/scripts?query=&limit=` | Read-only | Searches and returns sample Hinglish reel templates (`limit` 1–18) |
| `list_studio_activity` | `GET /api/mcp/activity?limit=` | Read-only | Reads recent automation feed entries and their IDs |
| `push_script_to_studio` | `POST /api/studio/scripts` | Create | Queues a tagged script in the web UI (max 3,500 chars) |
| `generate_voiceover` | `POST /api/studio/voiceovers` | Generate | Creates a 44.1 kHz WAV with `emotionTone`, `emotionIntensity`, `tempo`, and co-speaker routing |
| `extract_subtitles` | `POST /api/studio/subtitles` | Transcribe | Transcribes `sampleId`, public HTTPS `mediaUrl` (max 25 MB), or `mediaBase64` (max 12 MB decoded) |
| `delete_studio_activity` | `DELETE /api/mcp/activity/:id` or `DELETE /api/mcp/activity` | Destructive | Removes one item or clears history/artifacts — **requires `confirm: true`** |

The existing browser endpoints (`POST /api/voiceover/generate`, `POST /api/subtitles/transcribe`, and `GET /api/mcp/artifacts/:file`) remain intact so the web preview continues to work identically.

---

## Environment Variables

Copy `.env.example` to `.env` (never commit `.env` or real secrets):

| Variable | Required | Default | Purpose |
| --- | --- | --- | --- |
| `GEMINI_API_KEY` | Yes (for voiceover & subtitles) | — | Server-side Gemini API key used only by Express routes |
| `PORT` | No | `3000` | Port for the Express web app & HTTP `/mcp` server |
| `APP_URL` | No | Request origin | Public base URL used for generated `.wav`/`.srt` download links |
| `STUDIO_API_URL` | No | `http://127.0.0.1:3000` | Base URL the standalone `npm run mcp` stdio server calls |
| `MCP_AUTH_TOKEN` | Recommended outside localhost | Empty | Optional Bearer secret protecting `/mcp`, `/api/studio/*`, and `DELETE /api/mcp/activity*` |

Generate a strong token for `MCP_AUTH_TOKEN` when exposing the server beyond localhost:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## 1. Run Locally

```bash
npm install
cp .env.example .env
# Edit .env and add your GEMINI_API_KEY (never share or commit .env)
npm run dev
```

The web studio and API server will listen on `http://127.0.0.1:3000`.

To verify the standalone stdio MCP server launches cleanly (press `Ctrl+C` to stop):

```bash
npm run mcp
```

*(Startup logs are written strictly to `stderr` so `stdout` stays reserved for MCP JSON-RPC frames.)*

---

## 2. Connect to Claude Desktop

Add the `zaid-voiceover` entry to your Claude Desktop configuration file, replacing `/ABSOLUTE/PATH/TO/APP` with the full path to this project folder.

### Config File Locations
- **macOS:** `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Windows:** `%APPDATA%\Claude\claude_desktop_config.json`
- **Linux:** `~/.config/Claude/claude_desktop_config.json`

### Example Config (macOS / Linux)

```json
{
  "mcpServers": {
    "zaid-voiceover": {
      "command": "npx",
      "args": ["tsx", "/ABSOLUTE/PATH/TO/APP/mcp-desktop.ts"],
      "env": {
        "STUDIO_API_URL": "http://127.0.0.1:3000",
        "MCP_AUTH_TOKEN": "OPTIONAL_TOKEN_IF_SET_IN_ENV"
      }
    }
  }
}
```

### Example Config (Windows)

Use forward slashes or escaped backslashes (`\\`) and `npx.cmd`:

```json
{
  "mcpServers": {
    "zaid-voiceover": {
      "command": "npx.cmd",
      "args": ["tsx", "C:\\path\\to\\app\\mcp-desktop.ts"],
      "env": {
        "STUDIO_API_URL": "http://127.0.0.1:3000",
        "MCP_AUTH_TOKEN": "OPTIONAL_TOKEN_IF_SET_IN_ENV"
      }
    }
  }
}
```

If you did **not** set `MCP_AUTH_TOKEN` in `.env`, omit the `MCP_AUTH_TOKEN` line from `env`.

Restart Claude Desktop completely after saving the config file, then make sure `npm run dev` is running in a terminal.

### Optional: Connect to a Deployed HTTP `/mcp` Server

If the app is deployed over HTTPS with `MCP_AUTH_TOKEN` configured:

```json
{
  "mcpServers": {
    "zaid-voiceover-remote": {
      "command": "npx",
      "args": [
        "-y",
        "mcp-remote",
        "https://YOUR-DEPLOYED-DOMAIN/mcp",
        "--header",
        "Authorization:Bearer YOUR_MCP_AUTH_TOKEN"
      ]
    }
  }
}
```

---

## 3. Security Safeguards

- **Server-only credentials:** `GEMINI_API_KEY` and `MCP_AUTH_TOKEN` stay in server-side `process.env` and are never exposed to browser code or source control.
- **Timing-safe optional Bearer auth:** When `MCP_AUTH_TOKEN` is set, `/mcp`, `/api/studio/*`, and `DELETE /api/mcp/activity*` require `Authorization: Bearer <token>` verified via SHA-256 + `crypto.timingSafeEqual`.
- **Strict input validation & size caps:** All MCP tools and REST routes validate inputs with Zod (script length ≤ 3,500 chars, title ≤ 80 chars, tempo 0.8–1.35, strict enums for voice/tone/intensity/sampleId, base64 decoded limit ≤ 12 MB, remote URL limit ≤ 25 MB, `maxToolInputElements: 64`).
- **Explicit confirmation for destructive actions:** `delete_studio_activity` and `DELETE /api/mcp/activity*` reject requests unless `confirm: true` is explicitly passed.
- **Safe media fetching & path confinement:** `extract_subtitles` rejects private/loopback/link-local IPs and redirects for `mediaUrl`, and confines `sampleId` files strictly inside `public/assets/aistudio`.
- **Sanitized errors:** API and MCP error messages pass through `sanitizePublicError()` to redact keys, bearer tokens, and query secrets before returning.

---

## 4. How to Test Each MCP Tool

With `npm run dev` running on port `3000`, you can test every tool over `/mcp` using `curl` (add `-H "Authorization: Bearer $MCP_AUTH_TOKEN"` if set) or directly inside Claude Desktop:

1. **`list_voices_and_tags`**
   ```bash
   curl -s -X POST http://127.0.0.1:3000/mcp \
     -H "Content-Type: application/json" \
     -H "Accept: application/json, text/event-stream" \
     -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"list_voices_and_tags","arguments":{}}}'
   ```

2. **`list_sample_scripts`**
   ```bash
   curl -s -X POST http://127.0.0.1:3000/mcp \
     -H "Content-Type: application/json" \
     -H "Accept: application/json, text/event-stream" \
     -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"list_sample_scripts","arguments":{"query":"Papa","limit":3}}}'
   ```

3. **`push_script_to_studio`**
   ```bash
   curl -s -X POST http://127.0.0.1:3000/mcp \
     -H "Content-Type: application/json" \
     -H "Accept: application/json, text/event-stream" \
     -d '{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"push_script_to_studio","arguments":{"title":"Smoke Test","script":"[curious] Kya haal hai? [excited] Chaliye shuru karte hain!"}}}'
   ```

4. **`list_studio_activity`**
   ```bash
   curl -s -X POST http://127.0.0.1:3000/mcp \
     -H "Content-Type: application/json" \
     -H "Accept: application/json, text/event-stream" \
     -d '{"jsonrpc":"2.0","id":4,"method":"tools/call","params":{"name":"list_studio_activity","arguments":{"limit":5}}}'
   ```

5. **`generate_voiceover`** (requires `GEMINI_API_KEY`)
   ```bash
   curl -s -X POST http://127.0.0.1:3000/mcp \
     -H "Content-Type: application/json" \
     -H "Accept: application/json, text/event-stream" \
     -d '{"jsonrpc":"2.0","id":5,"method":"tools/call","params":{"name":"generate_voiceover","arguments":{"script":"[soft] Ek chhota sa test take.","voiceName":"ZaidClearConfident","emotionTone":"emotional","emotionIntensity":"expressive","tempo":1.0}}}'
   ```

6. **`extract_subtitles`** (requires `GEMINI_API_KEY`)
   ```bash
   curl -s -X POST http://127.0.0.1:3000/mcp \
     -H "Content-Type: application/json" \
     -H "Accept: application/json, text/event-stream" \
     -d '{"jsonrpc":"2.0","id":6,"method":"tools/call","params":{"name":"extract_subtitles","arguments":{"sampleId":"day4-reel","languageMode":"hinglish","captionStyle":"reel","includeSpeakers":true}}}'
   ```

7. **`delete_studio_activity`** (verify confirmation gate)
   - Without confirmation (must refuse with `isError: true`):
     ```bash
     curl -s -X POST http://127.0.0.1:3000/mcp \
       -H "Content-Type: application/json" \
       -H "Accept: application/json, text/event-stream" \
       -d '{"jsonrpc":"2.0","id":7,"method":"tools/call","params":{"name":"delete_studio_activity","arguments":{"id":"REPLACE_WITH_ACTIVITY_ID","confirm":false}}}'
     ```
   - With confirmation (deletes the item):
     ```bash
     curl -s -X POST http://127.0.0.1:3000/mcp \
       -H "Content-Type: application/json" \
       -H "Accept: application/json, text/event-stream" \
       -d '{"jsonrpc":"2.0","id":8,"method":"tools/call","params":{"name":"delete_studio_activity","arguments":{"id":"REPLACE_WITH_ACTIVITY_ID","confirm":true}}}'
     ```
