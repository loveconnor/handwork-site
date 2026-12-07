import { ProseCodeBlock } from "./components/ai/prose-code-block";
import { ChevronDown, ArrowUpRight } from "honestui/icons";
import SiteShell from "./components/SiteShell";
import Cloth from "./components/Cloth";
import DownloadButton, { DownloadNote } from "./components/DownloadButton";
import DesktopDownloads from "./components/DesktopDownloads";
import { ChangesMock, ReadMock, TestsMock, PermissionsMock } from "./components/AppMocks";
import freehandResults from "../public/benchmarks/freehand-2026-12-06/summary.json";
import CountUp from "./components/reactbits/CountUp";
import AnimatedContent from "./components/reactbits/AnimatedContent";
import HeroTitle from "./components/home/HeroTitle";
import CopyCommand from "./components/home/CopyCommand";
import Showcase from "./components/home/Showcase";
import Tabs from "./components/home/Tabs";
import ModelPicker from "./components/home/ModelPicker";
import StartLine from "./components/home/StartLine";
import { desktopVersion, desktopReleaseNotes } from "./downloads.mjs";
import { pageMetadata, release } from "./site-config.mjs";
import "./home.css";

export const metadata = pageMetadata("home");

const installLabels = { copy: "Copy install command", copied: "Install command copied.", copyFailed: "Copy unavailable. Select and copy the command above." };

// Providers from the Handwork README's native provider table. Grok models run through the xai provider.
const providers = ["OpenAI", "Anthropic", "Gemini", "xAI", "Mistral", "DeepSeek", "Grok", "OpenRouter", "Ollama"];

// Async search, peak agent RSS in MiB (summary.json, handwork-2026-10-19 and archived series).
const memory = [
  { agent: "Handwork", value: 24.4, ours: true },
  { agent: "Freehand", value: freehandResults.tasks.search.rss },
  { agent: "Codex", value: 234.0 },
  { agent: "Claude Code", value: 275.2 },
  { agent: "OpenCode", value: 790.1 },
].sort((a, b) => a.value - b.value);
const peakMemory = Math.max(...memory.map(row => row.value));

const steps = [
  { label: "Read", title: "It reads before it edits.", body: "Handwork searches the project and opens the files involved, then explains the problem before it changes anything.", spec: "@src/forecast.js", Mock: ReadMock },
  { label: "Edit", title: "Small, reviewable changes.", body: "Edits stay scoped to the task. Each one shows up as a diff you can read, then commit or discard.", spec: "src/forecast.js", Mock: ChangesMock },
  { label: "Test", title: "It runs your tests.", body: "Name the checks to run. Handwork runs them, reads the output, and tries again when something fails.", spec: "npm test", Mock: TestsMock },
  { label: "Permissions", title: "You set the rules.", body: "Ask before each action, auto-accept edits, let an AI reviewer decide, or give it full access.", spec: "/permissions ask", Mock: PermissionsMock },
];

const questions = [
  { q: "What is Handwork?", a: <>An AI coding agent. It connects the model you choose to your project, in the terminal or the desktop app, and can search the code, edit files, and run commands. Pair your phone to follow a session away from your desk.</> },
  { q: "Which models can I use?", a: <>OpenAI, Anthropic, Gemini, xAI, Mistral, DeepSeek, and OpenRouter with an API key or subscription, or your own Ollama server. The Codex and Copilot adapters run those providers' own agent engines.</> },
  { q: "Does my code leave my machine?", a: <>A cloud provider receives what a task needs: your prompt, code excerpts, tool results, and the conversation so far. Read your provider's data policy before sending private code, or run a local model through Ollama. <a href="/docs/#permissions">More on data</a>.</> },
  { q: "Can it run commands without asking?", a: <>That is your choice. <code>ask</code> prompts before sensitive actions, <code>auto</code> (the default) has them reviewed, and <code>full-access</code> turns the checks off. Run <code>/permissions</code> before your first task.</> },
  { q: "What does it run on?", a: <>The CLI runs on macOS with Apple Silicon; Windows x64 and ARM64 are experimental. The desktop app runs on macOS and Windows.</> },
  { q: "How do I start?", a: <>Install with <code>npm install -g handwork</code>, run <code>handwork</code> in a project folder, and connect a model with <code>/provider</code>. Or <a href="#download">download the desktop app</a>. The <a href="/docs/">setup guide</a> covers the rest.</> },
];

function Reveal({ children, delay = 0, className = "" }) {
  return <AnimatedContent distance={28} duration={1.1} ease="power3.out" blur={6} delay={delay} threshold={0.12} className={`lp-reveal ${className}`}>{children}</AnimatedContent>;
}

export default function Home() {
  return (
    <SiteShell active="home">
      <main id="main" className="lp">
        {/* Hero: the headline works; its o runs the tests on the line below */}
        <section className="hw-hero" aria-labelledby="hero-title">
          <div className="lp-band">
            <Cloth interactive fray="bottom" frayHeight={220} wave={0.22} size={12} density={0.34} from={0.35} seed={7} className="lp-cloth" />
            <div className="hw-hero-inner">
              <a className="hw-kicker" href={desktopReleaseNotes}><b>Desktop {desktopVersion}</b><span>Now on macOS and Windows</span><ArrowUpRight size={15} strokeWidth={2} aria-hidden="true" focusable="false" /></a>
              <HeroTitle />
              <div className="hw-hero-bar">
                <p><span>Tell it what to fix or build.</span> <span>It reads your code, makes the change, and runs your tests, with whichever AI model you choose.</span></p>
                <div className="hw-actions">
                  <DownloadButton />
                  <CopyCommand command="npm install -g handwork" className="is-sea" />
                </div>
              </div>
              <DownloadNote className="lp-download-note" />
            </div>
          </div>
        </section>

        {/* The film, steered by its scene names */}
        <section className="hw-section hw-reel process-section" id="in-action" aria-labelledby="action-heading">
          <h2 id="action-heading" className="sr-only">Handwork in the terminal, the desktop app, and on your phone</h2>
          <Showcase />
          <details className="transcript"><summary><ChevronDown size={18} strokeWidth={1.75} aria-hidden="true" focusable="false" /><span>About this recording</span></summary><p>An animation of Handwork in its three apps, sped up for clarity. The terminal scene is real CLI 0.1.8 output: Handwork is asked to fix the failing tests in a demo project, edits <code>src/forecast.js</code>, and reruns the suite until all three tests pass. The desktop and phone scenes are captures of the apps showing sample conversations. The silent video loops every 28 seconds.</p></details>
        </section>

        {/* How a task goes */}
        <section className="hw-section" id="features" aria-labelledby="steps-title">
          <div className="hw-intro">
            <h2 id="steps-title">You stay in charge.</h2>{" "}
            <p><span>Handwork reads, edits, and tests.</span> <span>You read the diff and decide what stays.</span></p>
          </div>
          <Tabs labels={steps.map((step) => step.label)} label="Task steps" className="hw-steps">
            {steps.map(({ label, title, body, spec, Mock }) => (
              <div key={label} className="hw-step">
                <div className="hw-step-visual" aria-hidden="true"><Mock /></div>
                <div className="hw-step-copy">
                  <p className="hw-spec"><code>{spec}</code></p>
                  <h3>{title}</h3>
                  <p>{body}</p>
                </div>
              </div>
            ))}
          </Tabs>
          <div className="hw-notes">
            <div>
              <p aria-hidden="true" className="hw-note-spec"><kbd>/resume</kbd><kbd>/compact</kbd></p>
              <h3>Picks up where you stopped</h3>
              <p>Conversations are saved, so you can come back to a task later with its full context.</p>
            </div>
            <div>
              <p aria-hidden="true" className="hw-note-spec"><kbd>skills</kbd><kbd>MCP</kbd><kbd>AGENTS.md</kbd></p>
              <h3>Knows your project</h3>
              <p>Project instructions, skills, and MCP tools carry your context from one session to the next.</p>
            </div>
            <div>
              <p aria-hidden="true" className="hw-note-spec"><del>auto</del><ins>ask</ins></p>
              <h3>Asks when you want it to</h3>
              <p>Permission rules decide what runs without a prompt. Change them at any time with <code>/permissions</code>.</p>
            </div>
          </div>
        </section>

        {/* Models, on the blue cloth */}
        <section className="hw-blue" aria-labelledby="models-title">
          <Cloth interactive fray="both" frayHeight={160} wave={0.2} size={12} density={0.3} from={0.2} seed={23} />
          <div className="hw-blue-inner">
            <div className="hw-intro">
              <h2 id="models-title">Bring your own model.</h2>{" "}
              <p><span>Use the account you already have.</span> <span>Or run one locally with Ollama.</span></p>
            </div>
            <ModelPicker providers={providers} />
          </div>
        </section>

        {/* The apps */}
        <section className="hw-section" aria-labelledby="apps-title">
          <div className="hw-intro is-center">
            <h2 id="apps-title">One agent, three places to use it.</h2>{" "}
            <p><span>The terminal, the desktop app, and your phone.</span> <span>Same session, same diff.</span></p>
          </div>
          <div className="hw-wall">
            <Reveal className="hw-tile is-desk">
              <div className="hw-tile-head"><h3>Desktop app</h3><span>v{desktopVersion}</span></div>
              <p>The conversation and the diff, side by side. Review, then commit.</p>
              <img src="/media/apps/desktop-review.webp" width="1400" height="941" alt="Handwork desktop app with the conversation beside the Changes panel showing the diff for src/forecast.js" loading="lazy" decoding="async" />
            </Reveal>
            <Reveal delay={0.08} className="hw-tile is-phone">
              <div className="hw-tile-head"><h3>Phone</h3></div>
              <p>Follow a session and read its changes from anywhere.</p>
              <div className="hw-phones">
                <img src="/media/apps/phone-session.webp" width="560" height="1218" alt="Handwork phone app showing a session that adds a five-day forecast" loading="lazy" decoding="async" />
                <img src="/media/apps/phone-diff.webp" width="560" height="1218" alt="Handwork phone app showing the diff for the forecast change" loading="lazy" decoding="async" />
              </div>
            </Reveal>
            <Reveal className="hw-tile is-cli">
              <div className="hw-tile-head"><h3>Command line</h3><span>v{release}</span></div>
              <p>The same agent in any project folder, with a terminal that stays responsive in long sessions.</p>
              <pre className="hw-cli-demo" aria-label="Example terminal session"><span className="is-dim">~/forecast-api $ </span>handwork{"\n"}<span className="is-dim">{"> "}</span>Fix the failing tests and run them{"\n\n"}<span className="is-blue">{"● "}</span>Read <span className="is-dim">src/forecast.js</span>{"\n"}<span className="is-blue">{"● "}</span>Edited <span className="is-dim">src/forecast.js</span>{"\n"}<span className="is-blue">{"● "}</span>Ran <span className="is-dim">npm test</span>{"\n"}<span className="is-green">  3 passed</span></pre>
            </Reveal>
            <Reveal delay={0.08} className="hw-tile is-start">
              <div className="hw-tile-head"><h3>Start screen</h3></div>
              <p>Pick a project and describe the task.</p>
              <img src="/media/apps/desktop-start.webp" width="1400" height="897" alt="Handwork desktop app start screen asking What are we making?, with recent sessions listed below" loading="lazy" decoding="async" />
            </Reveal>
          </div>
        </section>

        {/* Proof */}
        <section className="hw-section" id="benchmarks" aria-labelledby="benchmark-heading">
          <div className="hw-proof-intro">
            <h2 id="benchmark-heading"><span>Light on memory.</span> <span>Measured.</span></h2>
            <p>The runtime is written in Zig. Every attempt is kept, including failures, with the source linked.</p>
          </div>
          <dl className="hw-proof">
            <div><dt>peak memory on the async search task</dt><dd><CountUp to={24.4} decimals={1} duration={1.6} /><small>MiB</small></dd></div>
            <div><dt>complete fixes across four tasks, five attempts each</dt><dd><CountUp to={20} suffix=" / 20" duration={1.4} /></dd></div>
            <div><dt>median time to fix the async search task</dt><dd><CountUp to={29} decimals={1} suffix=" s" duration={1.4} /></dd></div>
            <div><dt>model providers, plus local models through Ollama</dt><dd><CountUp to={9} duration={1.2} /></dd></div>
          </dl>
          <Reveal className="hw-memory lp-memory">
            <p className="hw-memory-title">Peak agent memory, async search</p>
            <ul>
              {memory.map((row) => (
                <li key={row.agent} className={row.ours ? "is-ours" : undefined} style={{ "--w": row.value / peakMemory }}>
                  <span className="hw-memory-name">{row.agent}</span>
                  <span className="hw-memory-track"><span className="hw-memory-bar" aria-hidden="true"></span><span className="hw-memory-value">{`${row.value.toFixed(1)} MiB`}</span></span>
                </li>
              ))}
            </ul>
          </Reveal>
          <p className="hw-fineprint">OpenCode and Codex ran on September 18-19, Claude Code on October 4, Handwork on October 19, and Freehand in December 2026. Claude Code used Opus 5.5 at medium effort. The other four agents used GPT-6 Astra at low effort. Freehand ran on an M5 Pro and the October Handwork series ran on an M4 Pro. Different models and run dates limit the comparison, and four tasks do not establish an overall ranking.</p>
          <a className="lp-link" href="/benchmarks/">See every task and metric <ArrowUpRight size={15} strokeWidth={1.75} aria-hidden="true" focusable="false" /></a>
        </section>

        {/* Downloads */}
        <section className="hw-section lp-get" id="download" aria-labelledby="download-heading">
          <div className="hw-intro">
            <h2 id="download-heading">Get Handwork.</h2>{" "}
            <p><span>The desktop app and the command line run the same agent.</span> <span>Install either and connect a model.</span></p>
          </div>
          <div className="lp-get-panel">
            <div className="lp-desktop desktop-section" id="desktop">
              <div className="lp-get-head">
                <h3>Desktop app</h3>
                <span>v{desktopVersion}</span>
              </div>
              <p className="lp-get-copy">Open a folder, describe the task, and review every change before you commit. The agent is built in.</p>
              <DesktopDownloads />
              <p className="desktop-platform-note">Not sure which Windows build? Check Settings &gt; System &gt; About.</p>
              <div className="lp-get-foot">
                <a className="lp-link" href={desktopReleaseNotes}>Release notes <ArrowUpRight size={15} strokeWidth={1.75} aria-hidden="true" focusable="false" /></a>
              </div>
            </div>
            <div className="lp-cli" id="cli">
              <div className="lp-get-head">
                <h3>Command line</h3>
                <span>v{release}</span>
              </div>
              <p className="lp-get-copy">The same agent in your terminal, in any project folder.</p>
              <ProseCodeBlock compact language="shell" label="Install command" code="npm install -g handwork" className="install-code-block lp-install text-left" labels={installLabels} />
              <p className="lp-cli-note">macOS on Apple Silicon. Windows x64 and ARM64 are experimental.</p>
              <ol className="lp-steps">
                <li><span>01</span><p>Open a project folder and run <code>handwork</code>.</p></li>
                <li><span>02</span><p>Connect a model with <code>/provider</code>.</p></li>
                <li><span>03</span><p>Describe the change you want.</p></li>
              </ol>
              <div className="lp-get-foot">
                <a className="lp-link" href="/docs/">Read the setup guide <ArrowUpRight size={15} strokeWidth={1.75} aria-hidden="true" focusable="false" /></a>
              </div>
            </div>
          </div>
        </section>

        {/* Questions */}
        <section className="hw-section" aria-labelledby="questions-title">
          <div className="hw-faq">
            <h2 id="questions-title"><span>Good questions.</span> <span>Straight answers.</span></h2>
            <div className="hw-faq-list">
              {questions.map(({ q, a }, i) => (
                <details key={q} name="faq" open={i === 0}>
                  <summary><span>{q}</span><ChevronDown size={18} strokeWidth={1.75} aria-hidden="true" focusable="false" /></summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* The last line */}
        <section className="hw-start" aria-labelledby="start-title">
          <Cloth interactive fray="top" frayHeight={220} wave={0.22} size={12} density={0.34} from={0} seed={41} />
          <div className="hw-start-inner">
            <StartLine />
            <div className="hw-start-bar">
              <p>The desktop app or the CLI. Bring your own model.</p>
              <div className="hw-actions">
                <DownloadButton />
                <CopyCommand command="npm install -g handwork" className="is-sea" />
              </div>
            </div>
          </div>
        </section>
      </main>
    </SiteShell>
  );
}
