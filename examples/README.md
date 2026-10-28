# Examples — start here

Small, runnable programs that show what the Ziwei (Purple Star Astrology / 紫微斗数) agent
can do. They go from the **simplest** to the **more advanced** — work through them in order.
You do **not** need to be an experienced developer; each file is heavily commented.

## 1. One-time setup

**a) Install Node 18 or newer.** Check: `node --version`

**b) Install the package:**

```bash
npm install openai-iztro-agents
```

(The examples in this folder import from `../src` for local development. In your own app,
import from `openai-iztro-agents` instead.)

**c) Get an API key** (it looks like `sk_ziwei_...`) from the developer console.

## 2. Run an example

The examples read your key from the `ZIWEI_API_KEY` environment variable and run with
[`tsx`](https://www.npmjs.com/package/tsx):

```bash
# macOS / Linux:
ZIWEI_API_KEY=sk_ziwei_... npx tsx examples/01-hello-ziwei.ts

# Windows (PowerShell):
$env:ZIWEI_API_KEY="sk_ziwei_..."; npx tsx examples/01-hello-ziwei.ts
```

The reading prints to your screen.

## 3. The examples, simplest first

| File | What it teaches | Key idea |
|---|---|---|
| `01-hello-ziwei.ts` | Your first program: one rich, professional, chart-grounded reading. | Ziwei + `modelSettings.reasoning` |
| `02-prompt-gallery.ts` | **The showcase** — the same chart read for personality, fortune (流年运势), career, love, and wealth. Copy any prompt. | depth & variety |
| `03-streaming-chat.ts` | Show the reply as it's typed, live. | `run(agent, …, { stream: true })` |
| `04-memory-and-resume.ts` | Remember a conversation and **resume it later** (save the id, reload it next request). | `ChatSession` |
| `05-basic-local-tool.ts` | Let the agent call **one** of your functions. | `tool(...)` |
| `06-two-tools-at-once.ts` | The agent calls **two** of your functions in one turn. | parallel tools |
| `07-multi-step-booking.ts` | A two-step task: check your calendar, then book a free day. | tools used in sequence |
| `08-human-in-the-loop.ts` | Make the agent **ask your permission** before a sensitive action (e.g. sending email). | `needsApproval: true` |
| `09-limit-length-and-cost.ts` | Cap output size to bound **cost** in production (not a quality setting). | `modelSettings: { maxTokens }` |
| `10-chinese-chat.ts` | Do everything in Chinese (中文全程对话). | unicode end-to-end |
| `11-agent-as-tool.ts` | Use the Ziwei agent as **one tool** inside your own GPT agent. | agents-as-tools |
| `12-qimen-decision.ts` | Analyze one concrete decision and, when needed, calculate action windows with Qimen. | `iztroQimenAgent` + question time |
| `13-fast-ziwei-session.ts` | Illustrative customer-style multi-turn integration with a profile configured once. | `iztroZiweiFastAgent` + `ChatSession` |
| `fullstack-demo/` | The same React chat workbench backed by this JS SDK: list, rename, delete, fork, edit, charts, Markdown, and streaming. | production integration shape |

## A few words you'll see

- **The chart is automatic.** The agent reads and summarizes the Purple Star chart for you,
  on the server. You never write a tool to compute or summarize the chart — your tools are
  only for **your** world (calendar, email, notes, your own data).
- **Agent** — the Ziwei "brain" you talk to. You build it with `iztroZiweiAgent({...})`.
- **Tool** — one of *your* functions the agent is allowed to call. You define it with
  `tool(...)`. Your tools run locally in this process.
- **run** — the thing that actually runs a turn: `run(agent, 'your question')`.
- **Depth is the point.** Let the agent answer fully — the rich, chart-grounded reading is
  what makes this different from a generic chatbot. Shape *what* it covers and its tone in
  the `instructions` (see `02-prompt-gallery.ts`), not by forcing it short.
- **modelSettings** — supported OpenAI model options shared by Ziwei and Qimen.
  `reasoning: { effort: 'high' }` selects deep reasoning; `temperature` or `topP` may be
  used only in non-thinking mode, never together. DeepSeek does not support frequency or
  presence penalties. `maxTokens` is a separate hard ceiling for **cost control in
  production** (see `09-limit-length-and-cost.ts`).
  `providerData.language` forces an unmixed response language, while
  `providerData.metadata.current_datetime` carries the user's local Qimen question time.
- **ChatSession** — optional memory, so the agent remembers earlier messages. History lives
  on the server under a conversation id; **save `session.sessionId`** to resume the chat
  later (see `04-memory-and-resume.ts`). `listUserConversations(userId)` lists a user's chats.
- **Qimen** — use `iztroQimenAgent({...})` for one concrete, time-sensitive matter. It
  casts from the question time and needs no birth details; keep unrelated decisions in
  separate runs so each matter gets its own chart (see `12-qimen-decision.ts`).

## If something goes wrong

- **`apiKey is required`** → you didn't set `ZIWEI_API_KEY` and didn't paste a key.
- **`Cannot find module '../src/index.js'`** → run from the project root, after `npm install`.

Each example is self-contained — copy one, change the question, and you have your own app.

## Providing birth information: which example should I copy?

Choose **one** file. Each example runs independently, with no mode to select.

1. **You already know the birth information:** copy [14: instructions](14-birth-profile-instructions.ts). Edit the three birth values in `instructions`. This is the simplest starting point.
2. **Your app saves birth information in customer accounts:** copy [15: UserContext](15-birth-profile-user-context.ts). Your developer connects the saved account data. The instructions function explicitly gives those fields to the model.
3. **Let customers tell the assistant their birth information:** copy [16: conversation](16-birth-profile-conversation.ts). Birth details appear in the customer message; follow-up messages use the same session.

Start with the comment at the top of your chosen file: it explains when to use it, what to change, and how to run it. Set `ZIWEI_API_KEY` before running. Dates are Gregorian and birth times are local clock times including AM/PM, not time-branch indexes. If your calculation convention requires birthplace/timezone, collect and supply those too.

`UserContext` is a type defined in example 15, not a package import. Passing context alone does not make it visible to the model; the instructions function is required here. Keep API keys out of prompts and use a separate session per customer.
