import { Github } from "honestui/logos";
import { CtaLabel } from "./Cta";
import HeaderState from "./HeaderState";
import Sampler from "./Sampler";
import Cloth from "./Cloth";

// Reuse the package logo in the footer to emit its fixed clip-path ID only once.
export default function SiteShell({ active, children }) {
  return (
    <>
<header className="site-header"><div className="header-inner"><a className="header-logo" href="/" aria-label="Handwork home"><svg viewBox="0 0 520 520" aria-hidden="true"><g fill="currentColor"><rect x="12" y="8" width="146" height="504" rx="43" ry="43" /><rect x="362" y="8" width="146" height="504" rx="43" ry="43" /><path d="M 138 164 C 193 164, 226 160, 266 181 C 311 204, 316 246, 329 270 C 340 291, 349 298, 382 298 L 382 367 C 329 367, 293 349, 270 313 C 244 273, 235 231, 194 231 C 171 231, 153 238, 138 251 Z" /></g></svg></a><nav aria-label="Main navigation"><a href="/benchmarks/" aria-current={active === "benchmarks" ? "page" : undefined}>Benchmarks</a><a href="/about/" aria-current={active === "about" ? "page" : undefined}>About</a><a href="/docs/" aria-current={active === "docs" ? "page" : undefined}>Docs</a></nav><div className="header-end"><a className="github-link" href="https://github.com/loveconnor/handwork" aria-label="Handwork on GitHub"><Github id="github-mark" aria-hidden="true" focusable="false" /></a><span className="maker">Made by <a href="https://connorlove.com">Connor Love</a></span><a className="header-cta cta cta-dark cta-sm" href="/#download"><CtaLabel>Download</CtaLabel></a></div></div></header>
<HeaderState />
{children}
<footer className="site-footer"><Cloth fray="top" frayHeight={150} wave={0.2} size={12} density={0.3} from={0} seed={53} className="footer-cloth" />
  <div className="footer-top">
    <div className="footer-brand">
      <p>The coding agent that does the handwork.</p>
      <p className="footer-made">Made by <a href="https://connorlove.com">Connor Love</a></p>
    </div>
    <nav className="footer-links" aria-label="Footer navigation">
      <div><p>Get it</p><a href="/#download"><CtaLabel>Download</CtaLabel></a><a href="/docs/">Documentation</a><a href="/docs/#quick-start">Quick start</a></div>
      <div><p>Learn</p><a href="/benchmarks/">Benchmarks</a><a href="/about/">About</a><a href="/docs/#permissions">Permissions</a></div>
      <div><p>Source</p><a className="github-link footer-github" href="https://github.com/loveconnor/handwork" aria-label="Handwork on GitHub"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fillRule="evenodd" clipRule="evenodd" fill="currentColor" d="M12 0C5.37 0 0 5.37 0 12C0 17.31 3.435 21.795 8.205 23.385C8.805 23.49 9.03 23.13 9.03 22.815C9.03 22.53 9.015 21.585 9.015 20.58C6 21.135 5.22 19.845 4.98 19.17C4.845 18.825 4.26 17.76 3.75 17.475C3.33 17.25 2.73 16.695 3.735 16.68C4.68 16.665 5.355 17.55 5.58 17.91C6.66 19.725 8.385 19.215 9.075 18.9C9.18 18.12 9.495 17.595 9.84 17.295C7.17 16.995 4.38 15.96 4.38 11.37C4.38 10.065 4.845 8.985 5.61 8.145C5.49 7.845 5.07 6.615 5.73 4.965C5.73 4.965 6.735 4.65 9.03 6.195C9.99 5.925 11.01 5.79 12.03 5.79C13.05 5.79 14.07 5.925 15.03 6.195C17.325 4.635 18.33 4.965 18.33 4.965C18.99 6.615 18.57 7.845 18.45 8.145C19.215 8.985 19.68 10.05 19.68 11.37C19.68 15.975 16.875 16.995 14.205 17.295C14.64 17.67 15.015 18.39 15.015 19.515C15.015 21.12 15 22.41 15 22.815C15 23.13 15.225 23.505 15.825 23.385C20.565 21.795 24 17.295 24 12C24 5.37 18.63 0 12 0Z" /></svg>GitHub</a><a href="https://github.com/loveconnor/handwork/issues">Issues</a></div>
    </nav>
  </div>
  <a className="footer-sampler" href="/" aria-label="Handwork home"><Sampler text="handwork" thread={[255, 255, 255]} lifted={[180, 202, 255]} needle="#ffffff" /></a>
</footer>
    </>
  );
}
