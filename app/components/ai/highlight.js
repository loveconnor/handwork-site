// A small, dependency-free highlighter for the handful of languages the site shows.
// Each function turns one line into [type, text] tokens; `null` type means plain text.

const SHELL = /(\s+)|(#.*$)|("(?:[^"\\]|\\.)*"?|'[^']*'?)|(&&|\|\||\||;)|([^\s"'|;&]+)/g;

function shell(line) {
  const out = [];
  let expectCommand = true;
  for (const m of line.matchAll(SHELL)) {
    const [text, space, comment, string, operator, word] = m;
    if (space) out.push([null, text]);
    else if (comment) out.push(["comment", text]);
    else if (string) { out.push(["string", text]); expectCommand = false; }
    else if (operator) { out.push(["punct", text]); expectCommand = true; }
    else if (word) {
      const env = expectCommand && /^([A-Za-z_][A-Za-z0-9_]*=)(.*)$/.exec(word);
      if (env) { out.push(["variable", env[1]]); if (env[2]) out.push(["string", env[2]]); }
      else if (expectCommand) { out.push(["command", word]); expectCommand = false; }
      else if (word.startsWith("-")) out.push(["flag", word]);
      else if (/[/~]|^\.|\.\w+$/.test(word)) out.push(["path", word]);
      else out.push([null, word]);
    }
  }
  return out;
}

const JSON_TOKENS = /("(?:[^"\\]|\\.)*")(\s*:)?|\b(true|false|null)\b|(-?\d+(?:\.\d+)?)|([{}[\],:])/g;

function json(line) {
  const out = [];
  let last = 0;
  for (const m of line.matchAll(JSON_TOKENS)) {
    if (m.index > last) out.push([null, line.slice(last, m.index)]);
    const [text, string, colon, literal, number, punct] = m;
    if (string) { out.push([colon ? "key" : "string", string]); if (colon) out.push(["punct", colon]); }
    else if (literal) out.push(["literal", text]);
    else if (number) out.push(["literal", text]);
    else if (punct) out.push(["punct", text]);
    last = m.index + text.length;
  }
  if (last < line.length) out.push([null, line.slice(last)]);
  return out;
}

const MD_LINK = /(!?\[)([^\]]*)(\]\()([^)]*)(\))/g;

function markdown(line) {
  const out = [];
  let last = 0;
  for (const m of line.matchAll(MD_LINK)) {
    if (m.index > last) out.push([null, line.slice(last, m.index)]);
    out.push(["punct", m[1]], ["string", m[2]], ["punct", m[3]], ["path", m[4]], ["punct", m[5]]);
    last = m.index + m[0].length;
  }
  if (last < line.length) out.push([null, line.slice(last)]);
  return out;
}

const languages = { shell, json, markdown };

export function tokenize(line, language) {
  const fn = languages[language];
  return fn ? fn(line) : [[null, line]];
}

export const languageNames = { shell: "Shell", json: "JSON", markdown: "Markdown", text: "Prompt" };
