import fs from "node:fs";
import path from "node:path";
import { ArrowUpRight } from "honestui/icons";

// Everything below the comparison table is built at export time from the
// published summary files, so the page always matches the downloadable data.
const root = path.join(process.cwd(), "public/benchmarks");
const readJson = (name) => JSON.parse(fs.readFileSync(path.join(root, name, "summary.json"), "utf8"));
const latest = (pattern) => fs.readdirSync(root).filter((name) => pattern.test(name)).sort().at(-1);

const seriesName = latest(/^handwork-\d{4}-\d{2}-\d{2}$/);
const rerunName = latest(/^handwork-auth-cache-\d{4}-\d{2}-\d{2}$/);
const series = readJson(seriesName);
const rerun = rerunName ? readJson(rerunName) : null;

const order = ["search", "pagination", "tenant-cache", "bullmq"];
const freehandName = "freehand-2026-12-06";
const freehand = readJson(freehandName);
const comparisonKey = { search: "search", pagination: "pagination", "tenant-cache": "cache", bullmq: "bullmq" };

const tasks = {
  search: {
    name: "Async search",
    summary: "A search screen where a slow, older request can finish last and overwrite newer results. The fix has to keep only the latest request on screen, including its loading and error states.",
    scoring: "A private verifier with nine groups of checks, covering every order in which overlapping requests can complete.",
  },
  pagination: {
    name: "Pagination",
    summary: "A small TypeScript library that drops the last item at page boundaries. The fix has to return every item, including a final partial page, without changing the public API.",
    scoring: "Independent checks plus the existing tests. Tests may not be edited and no dependencies may be installed.",
  },
  "tenant-cache": {
    name: "Authorization and cache",
    summary: "An 18-file TypeScript service where membership checks and cached responses can leak data between organizations. The fix spans authorization, cache isolation, and invalidation.",
    scoring: "Eight groups of private checks plus the existing regression suite. A fix that covers only some of them fails.",
  },
  bullmq: {
    name: "BullMQ worker recovery",
    summary: "A regression injected into BullMQ 6.3.8, a widely used open-source job queue. Workers that have lost a job can still complete, fail, or retry it. The prompt does not say which files are involved.",
    scoring: "An independent evaluator using real Redis and separate worker processes, plus the existing test suite.",
  },
};

const time = (s) => `${s.toFixed(1)} s`;
const count = (n) => (n == null ? "Unavailable" : Math.round(n).toLocaleString("en-US"));
const decimal = (n) => (n == null ? "Unavailable" : n.toFixed(1));
const mib = (n) => `${n.toFixed(1)} MiB`;
const compact = (n) => (n == null ? null : n >= 1000 ? `${(n / 1000).toFixed(n >= 100000 ? 0 : 1)}k` : String(n));
const longDate = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });

// Handwork figures per task. Authorization and cache comes from the complete rerun when there is one.
const handwork = order.map((task) => {
  const fromRerun = task === "tenant-cache" && rerun?.handwork?.[task];
  return { task, rerun: Boolean(fromRerun), ...(fromRerun || series.handwork[task]) };
});

// Comparison values for every agent, with the same rerun substitution as the table above.
const comparison = Object.fromEntries(order.map((task) => {
  const key = comparisonKey[task];
  const source = task === "tenant-cache" && rerun?.comparison?.[key] ? rerun.comparison[key] : series.comparison[key];
  return [task, source];
}));
const allValues = order.flatMap((task) => [
  ...comparison[task].values.map((value, index) => ({ ...value, agent: series.comparison_order[index] })).filter(row => row.agent !== "freehand"),
  { ...freehand.tasks[task], agent: "freehand" },
]);
const sum = (rows, key) => rows.reduce((total, row) => total + row[key], 0);
const ours = allValues.filter((row) => row.agent === "handwork");
const theirs = allValues.filter((row) => row.agent !== "handwork");
const range = (rows) => [Math.min(...rows.map((row) => row.rss)), Math.max(...rows.map((row) => row.rss))];
const [oursLow, oursHigh] = range(ours);
const [theirsLow, theirsHigh] = range(theirs);

export function BenchmarkStats() {
  const stats = [
    { value: `${sum(ours, "fixes")}`, unit: `/ ${sum(ours, "attempts")}`, label: "Handwork attempts ended in a complete fix",
      compare: `${sum(allValues, "fixes")} of ${sum(allValues, "attempts")} across all ${new Set(allValues.map(row => row.agent)).size} agents` },
    { value: `${Math.round(oursLow)}-${Math.round(oursHigh)}`, unit: "MiB", label: "Handwork peak memory per task",
      compare: `${Math.round(theirsLow)}-${Math.round(theirsHigh)} MiB for the other agents` },
  ];
  return (
    <dl className="bm-stats">
      {stats.map((stat) => (
        <div key={stat.label}>
          <dt>{stat.label}</dt>
          <dd className="bm-stat-figure">{stat.value}<span>{stat.unit}</span></dd>
          <dd className="bm-stat-compare">{stat.compare}</dd>
        </div>
      ))}
    </dl>
  );
}

function SectionHead({ number, id, title, children }) {
  return (
    <div className="bm-head">
      <p className="section-number">{number}</p>
      <h2 id={id}>{title}</h2>
      {children && <p className="bm-lede">{children}</p>}
    </div>
  );
}

function AttemptRow({ label, note, attempts, budget }) {
  const longest = Math.max(...attempts.map((a) => a.duration_s));
  return (
    <div className="bm-attempt-row">
      <div className="bm-attempt-label"><span>{label}</span>{note && <small>{note}</small>}</div>
      <ol className="bm-attempt-list">
        {attempts.map((a) => {
          const flag = !a.accounting_available;
          return (
            <li key={a.attempt} className={a.success ? "is-pass" : "is-fail"} data-flag={flag || undefined}>
              <div className="bm-attempt-top"><span className="bm-attempt-n">#{a.attempt}</span><span className="bm-attempt-status">{a.success ? "Fixed" : "Failed"}</span></div>
              <p className="bm-attempt-time">{time(a.duration_s)}</p>
              <span className="bm-attempt-bar" aria-hidden="true"><span style={{ "--w": a.duration_s / Math.max(longest, 1) }} /></span>
              <p className="bm-attempt-meta">{flag ? "Tokens unavailable" : `${compact(a.input_tokens)} in · ${compact(a.output_tokens)} out`}</p>
            </li>
          );
        })}
      </ol>
      <p className="sr-only">Time limit {budget} seconds.</p>
    </div>
  );
}

const reports = [
  [freehandName, "Freehand, December 2026", "GPT-6 Astra at low effort on all four tasks, with every attempt and the machine details."],
  [seriesName, "Handwork, all four tasks", "The dated Handwork series behind this page, with every attempt and the full method."],
  [rerunName, "Authorization and cache rerun", "The complete five-attempt rerun that supplies the authorization and cache row."],
  ["claude-code", "Claude Code, October 4", "Opus 5.5 at medium effort on the same four tasks, with its method and attempts."],
  ["fair-comparison", "September comparison", "Handwork, OpenCode, and Codex rerun together on the three smaller tasks."],
  ["bullmq-recovery", "September BullMQ comparison", "Handwork, OpenCode, and Codex on BullMQ worker recovery, with paired results."],
  ["harness-efficiency", "Handwork build comparison", "Paired runs of two Handwork builds, used during development."],
].filter(([name]) => name && fs.existsSync(path.join(root, name, "REPORT.md")));

export default function BenchmarkDetails() {
  const budgets = series.method.budgets;
  const firstCache = series.attempts.filter((a) => a.task === "tenant-cache").sort((a, b) => a.attempt - b.attempt);
  const sleepNote = series.timing_notes?.find((note) => note.task === "tenant-cache");
  return (
    <>
      <section className="bm-section" aria-labelledby="tasks-heading" id="tasks">
        <SectionHead number="02" id="tasks-heading" title="The tasks">Each task is a bug with a written bug report. Every agent gets the same prompt and has to fix the code, run the tests, and leave everything else alone.</SectionHead>
        <div className="bm-tasks">
          {order.map((task, index) => (
            <article key={task} className="bm-task">
              <p className="bm-task-meta"><span>{String(index + 1).padStart(2, "0")}</span>{budgets[task].toLocaleString("en-US")} s limit · {series.method.attempts_per_task} attempts per agent</p>
              <h3>{tasks[task].name}</h3>
              <p>{tasks[task].summary}</p>
              <p className="bm-task-scoring"><strong>Scored by</strong>{tasks[task].scoring}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="bm-section" aria-labelledby="handwork-heading" id="handwork">
        <SectionHead number="03" id="handwork-heading" title="Handwork across all four tasks">One frozen build, run {longDate(series.date)} with GPT-6 Astra at low effort.</SectionHead>
        <div className="bm-table-wrap" role="region" aria-label="Handwork results by task" tabIndex={0}>
          <table className="bm-table">
            <thead><tr><th scope="col">Task</th><th scope="col">Complete fixes</th><th scope="col">Median time</th><th scope="col">Tool calls</th><th scope="col">Input tokens</th><th scope="col">Output tokens</th><th scope="col">Peak memory</th></tr></thead>
            <tbody>
              {handwork.map((row) => (
                <tr key={row.task}>
                  <th scope="row">{tasks[row.task].name}{row.rerun && <sup>*</sup>}</th>
                  <td><span className="bm-pass">{row.successes} / {row.attempts}</span></td>
                  <td>{time(row.median_success_seconds)}</td>
                  <td>{decimal(row.mean_tool_calls)}</td>
                  <td>{count(row.mean_input_tokens)}</td>
                  <td>{count(row.mean_output_tokens)}</td>
                  <td>{mib(row.median_peak_mib)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {rerun && <p className="bm-footnote">* From the complete rerun. The first series is shown in full below.</p>}
      </section>

      <section className="bm-section" aria-labelledby="attempts-heading" id="attempts">
        <SectionHead number="04" id="attempts-heading" title="Every attempt">All {series.attempts.length + (rerun?.attempts.length ?? 0)} scored Handwork runs from this series. Nothing was dropped or replaced, including the interrupted one.</SectionHead>
        <div className="bm-attempts">
          {order.filter((task) => task !== "tenant-cache").map((task) => (
            <AttemptRow key={task} label={tasks[task].name} budget={budgets[task]} attempts={series.attempts.filter((a) => a.task === task).sort((a, b) => a.attempt - b.attempt)} />
          ))}
          <AttemptRow label={tasks["tenant-cache"].name} note="First series" budget={budgets["tenant-cache"]} attempts={firstCache} />
          {rerun && <AttemptRow label={tasks["tenant-cache"].name} note="Rerun, used in the tables" budget={rerun.method.budgets["tenant-cache"]} attempts={rerun.attempts.filter((a) => a.task === "tenant-cache").sort((a, b) => a.attempt - b.attempt)} />}
        </div>
        {sleepNote && <p className="bm-footnote">Attempt #{sleepNote.attempt} of the first authorization and cache series overlapped with the Mac going to sleep, and a provider error left its token counts unavailable. Its stopwatch shows {time(sleepNote.stopwatch_s)}; the wall-clock interval was {time(sleepNote.artifact_interval_s)}. It stays in the record, and a complete rerun supplies that task's figures.</p>}
      </section>

      <section className="bm-section" aria-labelledby="method-heading" id="method">
        <SectionHead number="05" id="method-heading" title="How it was measured" />
        <dl className="bm-method">
          <div><dt>A complete fix</dt><dd>The agent finished within the time limit, exited cleanly, left protected files untouched, installed nothing, and passed the existing tests and every independent check. Anything less is a failure.</dd></div>
          <div><dt>Verifiers</dt><dd>Checks live outside the agent's workspace, where it cannot read them. Before scoring, a broken and a known-correct version of every task were run through them to confirm they tell the two apart.</dd></div>
          <div><dt>Time</dt><dd>Median across successful attempts. It includes model inference, network, and the agent's own tool and test runs, and excludes setup and grading.</dd></div>
          <div><dt>Tokens and tool calls</dt><dd>Means across every attempt, failures included. Cached input counts once. Agents define a tool call differently, so treat that column as a rough guide.</dd></div>
          <div><dt>Memory</dt><dd>Median sampled peak memory (RSS) of the agent process on this machine. Tests, tools, Redis, and hosted inference are excluded.</dd></div>
          <div><dt>Setup</dt><dd>The Handwork series ran on an Apple M4 Pro with 24 GiB of RAM, macOS 26.5.2, and Node 24.21. Runs were serial, each in a fresh Git workspace, using the same frozen ReleaseFast build. SHA-256 <code>{series.method.binary_sha256.slice(0, 12)}…</code></dd></div>
        </dl>
      </section>

      <section className="bm-section" aria-labelledby="limits-heading" id="limits">
        <SectionHead number="06" id="limits-heading" title="What these results don't show" />
        <ul className="bm-limits">
          <li><strong>Models and dates differ.</strong> Freehand, Handwork, OpenCode, and Codex used GPT-6 Astra at low effort. Claude Code used Opus 5.5 at medium effort. Freehand ran on an M5 Pro and the October Handwork series ran on an M4 Pro. This is not a pure harness comparison.</li>
          <li><strong>Four tasks is a small sample.</strong> Five attempts per task shows consistency on these problems, not an overall ranking.</li>
          <li><strong>These are not holdout tasks.</strong> They informed Handwork's development and now serve as regression coverage.</li>
          <li><strong>Each agent ran its own way.</strong> Instructions and native tools differ. In the September series, Handwork kept existing personal context, Codex ignored user rules, and OpenCode ran in pure mode.</li>
          <li><strong>Some things can't be controlled.</strong> Hosted model load, backend hardware, and cache state vary between runs.</li>
        </ul>
      </section>

      <section className="bm-section" aria-labelledby="data-heading" id="data">
        <SectionHead number="07" id="data-heading" title="Reports and raw data">Each series is published in full, with its own method notes and every attempt. Raw logs and workspaces stay local; these exports contain the figures and outcomes.</SectionHead>
        <ul className="bm-reports">
          {reports.map(([name, title, description]) => (
            <li key={name}>
              <div><h3>{title}</h3><p>{description}</p></div>
              <div className="bm-report-links">
                <a href={`/benchmarks/${name}/`}>Report <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" focusable="false" /></a>
                <a href={`/benchmarks/${name}/summary.json`}>JSON</a>
                <a href={`/benchmarks/${name}/REPORT.md`}>Markdown</a>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

