import Cloth from "./Cloth";

// The top of every inner page, set like the home page's opening: the sea
// with a woven edge that frays into the page, a kicker, a large headline, and
// the lede beside it. Pages pass their own kicker, h1, and lede as children so
// scripts that rewrite page markup (see scripts/refresh-*.mjs) still find it.
export default function PageHero({ children, className = "", seed = 11 }) {
  return (
    <header className={`cr-hero ${className}`}>
      <Cloth interactive fray="bottom" frayHeight={170} wave={0.22} size={12} density={0.34} from={0.3} seed={seed} />
      <div className="cr-hero-inner">{children}</div>
    </header>
  );
}
