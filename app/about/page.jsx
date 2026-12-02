import { ArrowUpRight, CodeXml, MessageCircle, Signature } from "honestui/icons";
import PageHero from "../components/PageHero";
import SiteShell from "../components/SiteShell";
import { pageMetadata, release } from "../site-config.mjs";
export const metadata = pageMetadata("about");

const links = [
  { href: "https://github.com/loveconnor/handwork", title: "Source code", text: "Browse the repository and the release notes.", url: "github.com/loveconnor/handwork", Icon: CodeXml },
  { href: "https://github.com/loveconnor/handwork/issues", title: "Issues and feedback", text: "Report a bug or ask for a feature.", url: "github.com/loveconnor/handwork/issues", Icon: MessageCircle },
  { href: "https://connorlove.com", title: "Connor Love", text: "The person who builds Handwork.", url: "connorlove.com", Icon: Signature },
];

const sections = [
  {
    id: "purpose-heading",
    title: "What it does",
    body: [
      "Handwork gives an AI model the tools to work on a real project: search the code, edit files, and run commands. Ask it to fix a bug, explain how something works, or make a change and run the tests.",
      "Saved conversations, project instructions, skills, and MCP tools carry your context from one session to the next.",
    ],
  },
  {
    id: "motivation-heading",
    title: "Why Zig",
    body: [
      "The agent runtime and terminal interface are written in Zig. The goal is a small memory footprint and a terminal that stays responsive during long sessions. On the async search benchmark, the agent peaked at 24.4 MiB.",
      "A JavaScript SDK lets other apps use the same agent with their own interface and tools.",
    ],
  },
  {
    id: "evidence-heading",
    title: "Results you can check",
    body: [
      <>The <a href="/benchmarks/">benchmark results</a> include every attempt, including failures, with timing, token use, and memory. Models and run dates differ between agents, and four tasks do not establish an overall ranking.</>,
    ],
  },
  {
    id: "release-heading",
    title: "Before you start",
    tag: release,
    body: [
      "Connect a cloud provider with an API key or subscription, or point Handwork at your own Ollama server. The Codex and Copilot adapters run those providers' own agent engines.",
      <>Handwork can edit files and run programs. <a href="/docs/#permissions">Set permissions</a> before your first task, then review the diff and test results.</>,
    ],
  },
];

export default function About() {
  return (
    <SiteShell active="about">
      <main id="main" className="cr-page about-page">
        <PageHero seed={17}>
          <h1>An AI coding agent that works with <em>the model you choose</em>.</h1>
          <p>Handwork connects the AI model you choose to your project, in the terminal or a desktop app. It is built by Connor Love.</p>
        </PageHero>
        <div className="cr-body">
          {sections.map((section, index) => (
            <section className="cr-chapter" aria-labelledby={section.id} key={section.id}>
              <div className="cr-chapter-mark">
                <span className="cr-numeral" aria-hidden="true">{["I", "II", "III", "IV"][index]}</span>
                <h2 id={section.id}>{section.title}{section.tag && <span className="row-tag">{section.tag}</span>}</h2>
              </div>
              <div className="cr-chapter-body">
                {section.body.map((paragraph, i) => <p key={i}>{paragraph}</p>)}
              </div>
            </section>
          ))}
          <section className="cr-links" aria-labelledby="resources-heading">
            <h2 id="resources-heading"><span>Source, feedback,</span> <span>and the person behind it.</span></h2>
            <nav aria-label="About resources">
              {links.map(({ href, title, text, url, Icon }) => (
                <a className="cr-tile" href={href} key={href}>
                  <span className="cr-tile-top">
                    <span className="cr-tile-icon"><Icon size={24} strokeWidth={1.75} aria-hidden="true" focusable="false" /></span>
                    <span className="cr-tile-go"><ArrowUpRight size={18} strokeWidth={2} aria-hidden="true" focusable="false" /></span>
                  </span>
                  <span className="cr-tile-title">{title}</span>
                  <span className="cr-tile-text">{text}</span>
                  <span className="cr-tile-url">{url}</span>
                </a>
              ))}
            </nav>
          </section>
        </div>
      </main>
    </SiteShell>
  );
}
