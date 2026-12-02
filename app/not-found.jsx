import { CtaLabel, CtaWell } from "./components/Cta";
import SiteShell from "./components/SiteShell";
import PageHero from "./components/PageHero";
import Sampler from "./components/Sampler";

export const metadata = {
  title: 'Page not found | Handwork',
  description: 'The requested Handwork page could not be found.',
  robots: { index: false },
};

export default function NotFound() {
  return (
    <SiteShell active="notFound">
      <main id="main" className="cr-page cr-missing">
        <PageHero className="cr-missing">
          <div className="cr-sampler"><Sampler text="404" thread={[255, 255, 255]} lifted={[180, 202, 255]} needle="#ffffff" /></div>
          <h1>That page does not exist.</h1>
          <p>The address may be wrong, or the page may have moved.</p>
          <div className="error-actions"><a className="cta cta-dark has-well" href="/"><CtaLabel>Return home</CtaLabel><CtaWell /></a><a className="cta cta-outline" href="/docs/"><CtaLabel>Read the docs</CtaLabel></a></div>
        </PageHero>
      </main>

    </SiteShell>
  );
}
