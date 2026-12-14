import { ASSETS, GUIDES, PRODUCT_NAME, SITE_UPDATED } from "./site-content.js";

/**
 * The visual language for this deployment's public pages: the k-o.pro design
 * system (tokens.css and the recipes in its components/bundle.css).
 *
 * Everything here is constrained by the Content-Security-Policy in http.ts:
 * `default-src 'none'` with `style-src 'unsafe-inline'`, `font-src 'self'` and
 * `img-src 'self'`. That rules out external stylesheets and any JavaScript, so
 * the system is carried as inline CSS, two self-hosted fonts and inline SVG.
 * Where a k-o.pro component needs a script (the slot-reel numbers, the sliding
 * nav indicator, reveal on scroll) the static form is used instead.
 *
 * What is taken from the system: the paper grounds and near-black ink, the
 * three hairlines, the mint accent as a fill only, Host Grotesk at weight 500
 * with tightening tracking for headings, Geist Mono for eyebrows and meta, pill
 * buttons 48px tall (ink, outline, and the accent pill on dark panels only),
 * rows under a 1px ink rule, cards on the surface tone, and the dark glow
 * panels for the places that ask for action. One theme, light. The MCP Apps
 * view (src/app-view/view.css) uses the same values, so a result rendered in a
 * client and the page that documents the tool look like one product.
 */

/** Public paths of the self-hosted fonts, served by http.ts from dist/fonts. */
export const FONT_ROUTES = {
  // k-o.pro's face. One variable file covers the three weights used (400-600).
  // Also loaded by the MCP Apps view (src/app-view), cross-origin.
  "host-grotesk-latin.woff2": "font/woff2",
  // k-o.pro's monospace, for eyebrows, counts, breadcrumbs, badges and code.
  "geist-mono-latin-400.woff2": "font/woff2",
} as const;

export type FontFile = keyof typeof FONT_ROUTES;

/**
 * Images, served from dist/img. The k-o.pro wordmark is a single black
 * transparent PNG. The rest are the icon set and the 1200x630 social card;
 * their names carry a version because this route is served immutable, so a
 * changed image has to ship under a new name.
 */
export const IMAGE_ROUTES = {
  "k-o-pro.png": "image/png",
  // v1 is the previous design. It stays served because links already shared
  // point at it and the route is immutable; new shares get v2.
  "og-card-v1.png": "image/png",
  "og-card-v2.png": "image/png",
  "icon-192-v1.png": "image/png",
  "apple-touch-icon-v1.png": "image/png",
  "favicon-v1.ico": "image/x-icon",
} as const;

export type ImageFile = keyof typeof IMAGE_ROUTES;

/**
 * Latin subsets only, lifted from k-o.pro's build.
 *
 * The `Fallback` face is not decoration: it re-declares the metric overrides
 * k-o.pro's build generates, so the system font shown during `swap` occupies
 * the same space as the real one and the heading does not reflow when the
 * webfont lands.
 */
const FONT_FACES = `
@font-face{font-family:"Host Grotesk";font-style:normal;font-weight:400 600;font-display:swap;
 src:url(/fonts/host-grotesk-latin.woff2) format("woff2");
 unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
@font-face{font-family:"Host Grotesk Fallback";src:local(Arial);
 ascent-override:96.69%;descent-override:30.01%;line-gap-override:0%;size-adjust:104.98%}
@font-face{font-family:"Geist Mono";font-style:normal;font-weight:400;font-display:swap;
 src:url(/fonts/geist-mono-latin-400.woff2) format("woff2")}
`;

/**
 * The k-o.pro design system's tokens, under its own names (tokens.css):
 * ground / surface / raised / sand, ink / text / muted, three hairlines, the
 * dark panel with its two text colours, and the mint accent with its darker
 * "ink" for text and its tint for fills.
 *
 * One theme, light: the design system has no dark theme and says not to
 * derive one. The accent is a fill only (1.4:1 on the ground); accent-coloured
 * text on a light ground is accent-ink.
 */
const TOKENS = `
:root{
 --color-ground:#f2f0eb; --color-surface:#fbfaf7; --color-raised:#edeae2; --color-sand:#e9e6de;
 --color-ink:#141412; --color-text:#3a3832; --color-muted:#57544c;
 --color-line:#1414121f; --color-line-soft:#14141214; --color-line-strong:#14141238;
 --color-panel:#47443e; --color-on-panel:#f2f0eb; --color-on-panel-muted:#d9d5cb;
 --color-accent:#5fe3a1; --color-accent-ink:#367152; --color-accent-tint:#d9f5e4;
 --color-warn:#8a5a10; --color-warn-tint:#f4e7cf; --color-error:#a23e2a; --color-error-tint:#f6e1dc;
 --ac:var(--color-accent); --dk:var(--color-panel);
 --gutter:clamp(16px,4vw,48px);
 --ease-soft:cubic-bezier(.2,.7,.2,1);
 --font-sans:"Host Grotesk","Host Grotesk Fallback",ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;
 --font-mono:"Geist Mono",ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;
 color-scheme:light;
}
`;

const BASE = `
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--color-ground);color:var(--color-text);
 font-family:var(--font-sans);font-size:17px;line-height:1.55;
 font-synthesis-weight:none;-webkit-font-smoothing:antialiased;
 display:flex;flex-direction:column;min-height:100vh}
::selection{background:color-mix(in srgb,var(--ac) 55%,#fbfaf7);color:var(--color-ink)}
/* The design system's container: 80rem of content with a fluid side gutter,
   so every block on every page shares the same two edges. */
.container{width:100%;max-width:calc(80rem + 2 * var(--gutter));margin-inline:auto;padding-inline:var(--gutter)}
main{flex:1}
h1,h2,h3{margin:0;color:var(--color-ink);font-weight:500;text-wrap:balance}
h1{font-size:clamp(36px,4.6vw,60px);line-height:1.06;letter-spacing:-.032em}
h2{font-size:clamp(24px,2.6vw,30px);line-height:1.15;letter-spacing:-.025em}
h3{font-size:19px;line-height:1.3;letter-spacing:-.01em}
p,li{margin:0 0 16px;text-wrap:pretty}
ul,ol{padding-left:20px;margin:0 0 16px}
li{margin-bottom:8px}
a{color:inherit;text-decoration:none}
strong{font-weight:600;color:var(--color-ink)}
code{font-family:var(--font-mono);font-size:.82em;background:var(--color-raised);
 padding:.14em .4em;border-radius:6px}
pre{font-family:var(--font-mono);font-size:13.5px;line-height:1.65;
 background:var(--color-surface);border:1px solid var(--color-line);border-radius:16px;
 padding:16px 20px;overflow-x:auto;margin:0 0 16px}
pre code{background:none;padding:0;font-size:1em;overflow-wrap:normal}
:not(pre) > code{overflow-wrap:anywhere}
.prose{min-width:0}
.prose pre{max-width:100%}
@media (max-width:639px){.prose > table,.prose table.params{display:block;overflow-x:auto}}
table{border-collapse:collapse;width:100%;font-size:15.5px;margin:0 0 16px}
th,td{text-align:left;padding:12px 16px 12px 0;border-bottom:1px solid var(--color-line);vertical-align:top}
th{font-family:var(--font-mono);font-weight:400;color:var(--color-muted);font-size:12px;
 border-bottom-color:var(--color-ink)}
/* k-o.pro marks a link with a hairline that a mint rule draws over on hover,
   not with a link colour. .ul is the recipe; running text inside main gets
   it without a class, and buttons, chips, rows and cards keep their own treatment. */
.ul,main :is(p,li,td,dd,figcaption,summary) a:not(.btn):not(.chip):not(.cover):not(.row){color:var(--color-ink);padding-bottom:3px;
 background:linear-gradient(var(--ac),var(--ac)) no-repeat 0 100%/0% 2px,
            linear-gradient(currentColor,currentColor) no-repeat 0 100%/100% 1px;
 transition:background-size .5s cubic-bezier(.2,.7,.2,1)}
.ul:hover,main :is(p,li,td,dd,figcaption,summary) a:not(.btn):not(.chip):not(.cover):not(.row):hover{background-size:100% 2px,100% 1px}
.lede{font-size:clamp(18px,1.6vw,20px);line-height:1.5;color:var(--color-text);max-width:560px;margin:0}
.eyebrow,.kicker{display:inline-flex;align-items:center;gap:10px;font-family:var(--font-mono);
 font-size:12.5px;line-height:1.5;color:var(--color-muted);margin:0}
.note{font-size:14.5px;line-height:1.5;color:var(--color-muted)}
.tool-name{font-family:var(--font-mono);font-size:.84em;white-space:nowrap}
.ask{font-style:italic}
.sq{flex:none;width:8px;height:8px;background:var(--ac)}
:focus-visible{outline:2px solid var(--color-ink);outline-offset:3px;border-radius:6px}
.glow :focus-visible{outline-color:var(--color-on-panel)}
`;

/**
 * The header (the design system's SiteHeader: a translucent bar with the nav
 * in a pill, the current page inked) and the footer.
 */
const HEADER_FOOTER = `
.hdr{position:sticky;top:0;z-index:50;width:100%;
 background:rgb(242 240 235 / .82);border-bottom:1px solid rgb(20 20 18 / .1);
 -webkit-backdrop-filter:blur(14px) saturate(1.4);backdrop-filter:blur(14px) saturate(1.4)}
@media (prefers-reduced-transparency:reduce){
 .hdr{-webkit-backdrop-filter:none;backdrop-filter:none;background:var(--color-ground)}
}
.hdr-in{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px 24px;padding-block:12px}
.brand{display:inline-flex;align-items:center;gap:12px;min-height:44px;white-space:nowrap;min-width:0}
.site-logo{display:block;height:24px;width:auto}
.brand-sub{font-family:var(--font-mono);font-size:12px;color:var(--color-muted);
 border-left:1px solid var(--color-line);padding-left:12px}
.hdr-nav{display:flex;gap:2px;padding:4px;border-radius:999px;font-size:14px;
 background:rgb(20 20 18 / .05);border:1px solid rgb(20 20 18 / .07);scrollbar-width:none}
.hdr-nav::-webkit-scrollbar{display:none}
.nl{display:inline-flex;align-items:center;min-height:36px;padding:0 16px;border-radius:999px;white-space:nowrap;
 color:var(--color-text);transition:color .35s cubic-bezier(.2,.7,.2,1),background-color .35s ease}
.nl:hover{color:var(--color-ink)}
.nl-cur,.nl-cur:hover{background:var(--color-ink);color:var(--color-ground)}
@media (max-width:900px){
 .hdr-nav{order:3;width:100%;overflow-x:auto}
 .nl{min-height:44px}
}
@media (max-width:420px){.brand-sub{display:none}}
/* The repo link: mark, slug, then the star count as a counter, echoing
   GitHub's own button so the number reads as "stars" without a label. */
.gh{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 14px 0 16px;border-radius:999px;
 border:1px solid var(--color-line-strong);color:var(--color-ink);font-size:13.5px;font-weight:500;white-space:nowrap;
 transition:transform .35s cubic-bezier(.2,.7,.2,1),border-color .3s ease}
.gh:hover{border-color:var(--color-ink);transform:translateY(-2px)}
.gh svg{width:17px;height:17px;flex:none}
.gh-stars{display:inline-flex;align-items:center;gap:4px;border-left:1px solid var(--color-line);padding-left:8px;
 font-family:var(--font-mono);font-size:12px;color:var(--color-muted);font-variant-numeric:tabular-nums}
.gh-label{display:none}
@media (width >= 64rem){.gh-label{display:inline}}
.site-foot{margin-top:clamp(72px,9vw,128px);border-top:1px solid var(--color-ink)}
.foot-in{display:grid;gap:32px 48px;padding-block:40px}
@media (width >= 48rem){.foot-in{grid-template-columns:1fr 1fr}}
.foot-label{font-family:var(--font-mono);font-size:12.5px;margin:0 0 8px;color:var(--color-muted)}
.foot-links{display:flex;flex-wrap:wrap;gap:0 24px;font-size:15px;margin:0;padding:0;list-style:none}
.foot-links li{margin:0;display:inline-flex;align-items:center;min-height:44px}
.foot-meta{grid-column:1/-1;display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px 32px;
 font-family:var(--font-mono);font-size:12.5px;color:var(--color-muted);
 border-top:1px solid var(--color-line);padding-top:20px}
.foot-meta .note{font-family:var(--font-sans);font-size:13.5px;margin:0;max-width:640px}
`;

const COMPONENTS = `
/* Buttons: everything that acts is a pill, 48px tall. Ink on the ground,
   outline beside it, and the accent pill on a dark panel only. */
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:48px;padding:0 22px;
 border-radius:999px;font-size:15px;font-weight:500;line-height:1;white-space:nowrap;border:1px solid transparent;
 transition:transform .35s cubic-bezier(.2,.7,.2,1),background-color .3s ease,border-color .3s ease}
.btn:hover{transform:translateY(-2px)}
.btn:active{transform:translateY(0)}
.btn svg{width:17px;height:17px;flex:none}
.btn-ink{background:var(--color-ink);color:var(--color-ground)}
.btn-ink:hover{background:#2e2d29}
.btn-line{border-color:var(--color-line-strong);color:var(--color-ink)}
.btn-line:hover{border-color:var(--color-ink)}
.btn-ac{background:var(--ac);color:var(--color-ink);font-weight:600}
.btn-ac:hover{filter:brightness(1.06)}
.btn-panel{border-color:rgb(242 240 235 / .22);color:var(--color-on-panel)}
.btn-panel:hover{border-color:var(--color-on-panel)}
.cta-row{display:flex;flex-wrap:wrap;align-items:center;gap:12px;margin:0}
.chip{display:inline-flex;align-items:center;min-height:44px;padding:0 16px;border-radius:999px;
 border:1px solid var(--color-line-strong);color:var(--color-ink);font-size:14px;
 transition:border-color .35s ease,background-color .35s ease}
.chip:hover{border-color:var(--color-ink)}
.related{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 16px;padding:0;list-style:none}
.related li{margin:0}
/* Badges and status pills: always a word, never a colour alone. */
.tag{display:inline-flex;align-items:center;min-height:24px;padding:0 10px;border-radius:999px;
 font-family:var(--font-mono);font-size:12px;white-space:nowrap;
 color:var(--color-text);background:var(--color-ground);border:1px solid var(--color-line)}
.tag.ok{color:var(--color-accent-ink);background:var(--color-accent-tint);border-color:transparent}
.tag.warn{color:var(--color-warn);background:var(--color-warn-tint);border-color:transparent}
.tag.err{color:var(--color-error);background:var(--color-error-tint);border-color:transparent}
.pill-row{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 24px;padding:0;list-style:none}
.pill-row li{margin:0;font-family:var(--font-mono);font-size:12px;
 display:inline-flex;align-items:center;gap:8px;min-height:28px;
 border:1px solid var(--color-line);border-radius:999px;padding:0 12px;color:var(--color-text)}
.pill-row li::before{content:"";width:6px;height:6px;border-radius:999px;background:var(--ac);flex:none}
/* Cards sit on the surface tone with a hairline; separation is border and
   tone, and shadow appears only when a linked card lifts. */
.card{background:var(--color-surface);border:1px solid var(--color-line);
 border-radius:24px;padding:clamp(20px,2.4vw,32px);margin:0 0 16px}
.card h3{margin:0 0 8px}
.card p:last-child,.card ul:last-child{margin-bottom:0}
.grid{display:grid;gap:16px;margin:0 0 16px}
.grid > .card{margin:0;display:flex;flex-direction:column}
@media (width >= 40rem){.grid-2{grid-template-columns:1fr 1fr}}
.grid-3{grid-template-columns:1fr}
@media (width >= 40rem){.grid-3{grid-template-columns:1fr 1fr}}
@media (width >= 64rem){.grid-3{grid-template-columns:1fr 1fr 1fr}}
/* A card that is one link: its last line is the anchor, stretched over the
   whole card, so the heading stays a plain heading (in the Markdown form too)
   while the entire tile is the click target. */
.card.lift{position:relative}
.card a.cover::after{content:"";position:absolute;inset:0;border-radius:24px}
.card .count{font-family:var(--font-mono);font-size:12.5px;color:var(--color-muted);margin:0 0 20px}
.card .go{margin:auto 0 0;padding-top:20px;font-size:15px;font-weight:500;color:var(--color-ink)}
.card-ink{background:var(--color-sand);border-color:transparent}
/* Rows: a list opens with a 1px ink rule; each row is one link that nudges
   right on hover and shows its arrow. */
.rows{list-style:none;margin:0;padding:0;border-top:1px solid var(--color-ink)}
.rows > li{margin:0;border-bottom:1px solid var(--color-line)}
.row{display:grid;grid-template-columns:1fr auto;align-items:center;gap:4px 24px;padding:22px 0;
 transition:transform .5s cubic-bezier(.2,.7,.2,1)}
.row:hover{transform:translateX(10px)}
.row-title{grid-column:1;font-size:19px;line-height:1.3;font-weight:500;letter-spacing:-.01em;color:var(--color-ink)}
.row-desc{grid-column:1;font-size:15.5px;line-height:1.55;color:var(--color-text);max-width:560px}
.row > .arw{grid-column:2;grid-row:1 / span 2;color:var(--color-ink)}
@media (max-width:640px){.row > .arw{display:none}}
/* Steps in the guides: a numbered block under an ink rule. */
.step{border-top:1px solid var(--color-ink);padding-top:20px;margin:0 0 32px}
.step h3{margin:0 0 8px}
.step p:last-child,.step pre:last-child{margin-bottom:0}
.step .cta-row{margin:0 0 16px}
.faq{border-top:1px solid var(--color-line);padding-top:20px;margin-top:20px}
.faq h3{margin:0 0 8px}
.faq p:last-child{margin-bottom:0}
.tool-block{border-top:1px solid var(--color-line);padding-top:20px;margin-top:28px}
.tool-block h3{margin:0 0 8px}
.params td:first-child{white-space:nowrap}
.more{font-weight:500;color:var(--color-ink)}
.byline{font-size:15.5px}
.crumbs{font-family:var(--font-mono);font-size:12px;color:var(--color-muted);margin:0;padding:0;
 list-style:none;display:flex;flex-wrap:wrap;gap:4px 8px}
.crumbs li{margin:0;display:flex;gap:8px}
.crumbs li + li::before{content:"/"}
.crumbs a{padding-bottom:2px}
/* Real tool output. No JavaScript is allowed here, so the expandable blocks
   are plain details elements, which need none. */
.example{margin:0 0 24px}
.example pre{max-height:26rem;overflow:auto}
.example figcaption{margin:0 0 10px}
.example .note{margin:8px 0 0}
details.example-toggle{border:1px solid var(--color-line);border-radius:16px;
 padding:14px 20px;margin:0 0 12px;background:var(--color-surface)}
details.example-toggle[open]{padding-bottom:20px}
details.example-toggle > summary{cursor:pointer;font-weight:500;color:var(--color-ink);min-height:28px}
details.example-toggle > summary .note{font-weight:400}
details.example-toggle > .example{margin:16px 0 0}
/* Dark glow panels: the few places that ask for action. The glow and dot
   grid are the design system's .glow recipe, drawn from custom properties;
   the drift itself is in MOTION, so reduced motion gets a still panel. */
.glow{position:relative;overflow:hidden;isolation:isolate;background:var(--dk);color:var(--color-on-panel);
 border-radius:32px;padding:clamp(28px,4.4vw,56px)}
.glow::before{content:"";position:absolute;inset:-40%;z-index:-1;pointer-events:none;
 background:radial-gradient(var(--gs1) var(--gs1) at var(--gp1),color-mix(in srgb,var(--ac) var(--ga1),transparent),transparent 70%),
  radial-gradient(var(--gs2) var(--gs2) at var(--gp2),rgb(242 240 235 / var(--ga2)),transparent 70%)}
.glow::after{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;
 background-image:radial-gradient(rgb(242 240 235 / .13) 1px,transparent 1.3px);
 background-size:var(--gd) var(--gd);-webkit-mask-image:var(--gm);mask-image:var(--gm)}
.glow-civ{--gs1:34%;--gp1:29% 27%;--ga1:22%;--gs2:30%;--gp2:75% 78%;--ga2:.07;--gan:drift-b;--gt:18s;--gd:22px;
 --gm:linear-gradient(155deg,#000 0%,transparent 60%)}
.glow-cta{--gs1:38%;--gp1:73% 75%;--ga1:20%;--gs2:30%;--gp2:25% 22%;--ga2:.06;--gan:drift;--gt:22s;--gd:20px;
 --gm:radial-gradient(75% 95% at 100% 100%,#000 0%,transparent 70%)}
.glow h2,.glow h3{color:var(--color-on-panel)}
.glow p,.glow .eyebrow,.glow .note{color:var(--color-on-panel-muted)}
.glow code{background:rgb(20 20 18 / .28);color:var(--color-on-panel)}
.glow pre{background:rgb(20 20 18 / .28);border-color:rgb(242 240 235 / .14);color:var(--color-on-panel)}
.glow pre code{background:none}
main .glow :is(p,li) a:not(.btn):not(.chip):not(.cover):not(.row),.glow .ul{color:var(--color-on-panel)}
`;

/**
 * The landing page's sections and the guide pages' frame. Section rhythm is
 * the design system's: 112px above a section on a wide screen, a mono eyebrow
 * with the 8px accent square, then a heading at the section size.
 */
const LAYOUT = `
.sec{padding-top:clamp(64px,8vw,112px)}
.sec-head{display:flex;flex-direction:column;gap:16px;max-width:720px;margin:0 0 clamp(28px,3.4vw,48px)}
.sec-head p{margin:0;max-width:600px}
.h-sec{font-size:clamp(30px,3.6vw,48px);line-height:1.05;letter-spacing:-.03em}
h2[id],section[id]{scroll-margin-top:96px}
/* Hero: copy on the left, the product's own interface on the right, then
   three figures under an ink rule. */
.hero{padding-top:clamp(40px,6vw,88px)}
.hero-grid{display:grid;gap:40px clamp(32px,5vw,72px);align-items:center}
@media (width >= 64rem){.hero-grid{grid-template-columns:minmax(0,1.05fr) minmax(0,.95fr)}}
.hero-copy{display:flex;flex-direction:column;align-items:flex-start;gap:24px;min-width:0}
.display-home{font-size:clamp(38px,4.5vw,64px);line-height:1.04;letter-spacing:-.035em}
/* The product name's suffix sits under the h1's main line, smaller, so the
   h1 carries the whole name without the display size wrapping awkwardly. */
.h1-sub{display:block;font-family:var(--font-mono);font-weight:400;font-size:13.5px;letter-spacing:0;line-height:1.5;
 color:var(--color-muted);margin-top:16px}
.hero .demo{margin:0}
.hero .demo-cards{grid-template-columns:1fr 1fr}
.stats{display:grid;gap:0 24px;margin:clamp(40px,5vw,72px) 0 0;padding:0;list-style:none;border-top:1px solid var(--color-ink)}
@media (width >= 40rem){.stats{grid-template-columns:repeat(3,minmax(0,1fr))}}
.stats > li{display:flex;flex-direction:column;gap:8px;padding-top:20px}
.stats span{font-size:14.5px;line-height:1.45;color:var(--color-text);max-width:280px}
.stats b{font-size:44px;line-height:1;font-weight:500;letter-spacing:-.04em;color:var(--color-ink);
 font-variant-numeric:tabular-nums}
@media (max-width:639px){.stats > li{padding-bottom:20px}}
/* Two columns with the intro held on the left while the list scrolls. */
.split{display:grid;gap:32px 64px}
@media (width >= 64rem){
 .split{grid-template-columns:minmax(0,5fr) minmax(0,7fr);align-items:start}
 .split > .sec-head{position:sticky;top:112px;margin:0}
}
.demo-pair{display:grid;gap:16px;align-items:start}
@media (width >= 72rem){.demo-pair{grid-template-columns:minmax(0,5fr) minmax(0,7fr)}}
.demo-pair .demo{margin:0;min-width:0}
/* Connect: three ways in, side by side on the dark panel. */
.ways{display:grid;gap:32px 40px;margin-top:clamp(28px,3.4vw,44px)}
@media (width >= 64rem){.ways{grid-template-columns:repeat(3,minmax(0,1fr))}}
.way{display:flex;flex-direction:column;align-items:flex-start;gap:12px;min-width:0;
 border-top:1px solid rgb(242 240 235 / .22);padding-top:20px}
.way > *{margin:0;max-width:100%}
.way pre{white-space:pre-wrap;word-break:break-all}
.way .num{font-family:var(--font-mono);font-size:12.5px;color:var(--color-on-panel-muted)}
.way .btn{margin-top:auto}
.sec-foot{margin:24px 0 0;max-width:760px}
.keeps{display:grid;gap:0 24px;margin:32px 0 24px;padding:0;list-style:none;border-top:1px solid var(--color-ink)}
@media (width >= 48rem){.keeps{grid-template-columns:repeat(3,minmax(0,1fr))}}
.keeps li{margin:0;padding:20px 0 0;font-size:15.5px;line-height:1.55}
.links-row{display:flex;flex-wrap:wrap;gap:8px 28px;margin:0;font-weight:500}
.links-row a{display:inline-flex;align-items:center;gap:6px;min-height:44px}
.band{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:24px 48px}
.band-copy{display:flex;flex:1 1 420px;flex-direction:column;gap:14px}
.band-copy h2{font-size:clamp(30px,3.2vw,44px);line-height:1.08;letter-spacing:-.03em}
.band-copy p{margin:0;font-size:16.5px;max-width:540px}
.news{list-style:none;padding:0;margin:0 0 24px;border-top:1px solid var(--color-ink)}
.news li{display:grid;grid-template-columns:88px 1fr;gap:16px;margin:0;padding:16px 0;border-bottom:1px solid var(--color-line);
 font-size:15.5px}
.news .ver{font-family:var(--font-mono);font-size:12.5px;color:var(--color-muted);padding-top:3px}
.after-band{display:grid;gap:24px 64px;margin-top:clamp(40px,5vw,64px)}
@media (width >= 64rem){.after-band{grid-template-columns:minmax(0,7fr) minmax(0,5fr);align-items:start}}
.after-band h3{font-family:var(--font-mono);font-weight:400;font-size:12.5px;letter-spacing:0;color:var(--color-muted);margin:0 0 12px}
/* Guide pages: breadcrumb, eyebrow, h1 and lead, then a readable column. */
.page-head{display:flex;flex-direction:column;align-items:flex-start;gap:20px;padding-top:clamp(40px,6vw,88px);
 padding-bottom:clamp(32px,4vw,56px)}
.page-head h1{max-width:900px}
.page-head .lede{max-width:640px}
.prose{max-width:760px;font-size:17px;line-height:1.65}
.prose > h2{margin:56px 0 16px}
.prose > h2:first-child{margin-top:0}
.prose h3{margin:32px 0 8px}
.prose .card h3,.prose .step h3,.prose .faq h3,.prose .tool-block h3{margin-top:0}
.prose .demo,.prose .example,.prose table{max-width:100%}
`;

/** The GitHub mark, inline because `default-src 'none'` forbids <img>. */
export const GITHUB_MARK =
  `<svg viewBox="0 0 16 16" aria-hidden="true" fill="currentColor">` +
  `<path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z"/>` +
  `</svg>`;

const STAR_MARK =
  `<svg viewBox="0 0 16 16" aria-hidden="true" fill="currentColor" ` +
  `style="width:.85rem;height:.85rem">` +
  `<path d="M8 .25a.75.75 0 0 1 .673.418l1.882 3.815 4.21.612a.75.75 0 0 1 .416 1.279l-3.046 2.97.719 4.192a.75.75 0 0 1-1.088.791L8 12.347l-3.766 1.98a.75.75 0 0 1-1.088-.79l.72-4.194L.818 6.374a.75.75 0 0 1 .416-1.28l4.21-.611L7.327.668A.75.75 0 0 1 8 .25Z"/>` +
  `</svg>`;

/**
 * Motion, taken from k-o.pro's stylesheet: the same keyframes, durations,
 * delays and its one easing curve, cubic-bezier(.2,.7,.2,1).
 *
 *  - .hw     each headline word rises out of a blur, 42ms after the last
 *  - .mark   the mint rule draws itself under a phrase once the headline lands
 *  - .fade   the rest of the hero follows, staggered by --d
 *  - .lift   a linked card rises on hover; .arw nudges its arrow; .row slides
 *  - .dot    the live-status dot pulses
 *  - .glow   the accent glow drifts slowly behind a dark panel
 *
 * Only the hero enters. Nothing below it fades in on scroll: k-o.pro does that
 * with a script, these pages allow none, and content that waits for the
 * viewport is content a fetcher or a full-page capture can miss. Every rule
 * that hides or moves anything sits inside the no-preference query, so nothing
 * can be left invisible under prefers-reduced-motion.
 */
const MOTION = `
.mark{background:linear-gradient(var(--ac),var(--ac)) no-repeat 0 90%/100% .13em;
 -webkit-box-decoration-break:clone;box-decoration-break:clone}
.arw{display:inline-block;transition:transform .4s cubic-bezier(.2,.7,.2,1)}
a:hover .arw,.lift:hover .arw{transform:translate(4px)}
.lift{transition:transform .5s cubic-bezier(.2,.7,.2,1),box-shadow .5s cubic-bezier(.2,.7,.2,1)}
.lift:hover{transform:translateY(-4px);box-shadow:0 28px 56px -32px #14141261}
.dot{position:relative;flex:none;width:7px;height:7px;border-radius:50%;background:var(--ac)}
@media (prefers-reduced-motion:no-preference){
 html{scroll-behavior:smooth}
 @keyframes hw{0%{opacity:0;filter:blur(10px);transform:translateY(.45em)}to{opacity:1;filter:none;transform:none}}
 @keyframes mark{to{background-size:100% .13em}}
 @keyframes fade{0%{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
 @keyframes ping{0%{opacity:.9;transform:scale(.6)}80%,to{opacity:0;transform:scale(1.7)}}
 @keyframes growX{0%{transform:scaleX(0)}to{transform:scaleX(1)}}
 @keyframes drift{0%{transform:none}to{transform:translate(-9%,7%) rotate(10deg)}}
 @keyframes drift-b{0%{transform:none}to{transform:translate(8%,6%) rotate(-8deg)}}
 .hw{display:inline-block;animation:.95s cubic-bezier(.2,.7,.2,1) both hw;
  animation-delay:calc(var(--i,0) * 42ms + .12s)}
 .mark{background-size:0% .13em;animation:1.1s cubic-bezier(.2,.7,.2,1) 1.15s forwards mark}
 .fade{animation:.9s cubic-bezier(.2,.7,.2,1) both fade;animation-delay:calc(var(--d,0) * .11s + .85s)}
 .dot::after{content:"";position:absolute;inset:-4px;border:1.5px solid var(--ac);border-radius:50%;
  animation:2.4s ease-out infinite ping}
 .hero .hbar{transform-origin:0;animation:growX 1.1s cubic-bezier(.2,.7,.2,1) 1.6s both}
 .glow::before{animation:var(--gan) var(--gt) ease-in-out infinite alternate}
}
@media (prefers-reduced-motion:reduce){
 *,*::before,*::after{transition-duration:.001ms !important;transition-delay:0s !important}
}
`;

/**
 * Static renderings of the MCP Apps view, for the pages. Same tokens and the
 * same shapes as src/app-view/view.css, drawn with plain HTML so they need no
 * script and no image file, stay sharp at any size and stay readable as text.
 */
const DEMO = `
.demo{margin:0 0 24px}
.demo-frame{background:var(--color-surface);border:1px solid var(--color-line);border-radius:24px;
 padding:clamp(18px,2vw,28px)}
.demo figcaption{font-family:var(--font-mono);font-size:12px;line-height:1.5;color:var(--color-muted);margin:12px 4px 0}
.demo-eyebrow{font-family:var(--font-mono);font-size:12px;color:var(--color-muted);margin:0 0 8px}
.demo-title{font-size:24px;font-weight:500;letter-spacing:-.02em;line-height:1.2;color:var(--color-ink);margin:0}
.demo-sub{font-size:14.5px;color:var(--color-muted);margin:4px 0 18px}
.demo-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(8rem,1fr));gap:8px;margin:0 0 8px}
.demo-card{background:var(--color-ground);border:1px solid var(--color-line-soft);border-radius:12px;padding:14px 16px;min-width:0}
.demo-card .k{font-family:var(--font-mono);font-size:12px;color:var(--color-muted)}
.demo-card .v{font-size:28px;line-height:1.1;font-weight:500;letter-spacing:-.03em;color:var(--color-ink);margin-top:8px;
 font-variant-numeric:tabular-nums}
.demo-card .d{font-family:var(--font-mono);font-size:12px;margin-top:6px}
.good{color:var(--color-accent-ink)} .bad{color:var(--color-error)}
.demo-tile{background:var(--color-ground);border:1px solid var(--color-line-soft);border-radius:12px;overflow-x:auto}
.demo-tile table{margin:0;font-size:14px;font-variant-numeric:tabular-nums}
.demo-tile th,.demo-tile td{padding:10px 12px;vertical-align:middle;border-bottom:1px solid var(--color-line)}
.demo-tile th{border-bottom-color:var(--color-line)}
.demo-tile tr:last-child td{border-bottom:0}
.demo-tile td{color:var(--color-ink)}
.demo-tile .n{text-align:right;white-space:nowrap}
.hbar-track{display:inline-block;vertical-align:middle;width:56px;height:6px;margin-left:8px;
 background:var(--color-line);border-radius:999px;overflow:hidden}
.hbar{display:block;height:100%;background:var(--ac);border-radius:999px}
.hbar.neg{background:var(--color-error)}
`;

/** The "how it works" diagram. */
const BLOCKS = `
.flow{display:grid;gap:8px;margin:0;align-items:stretch}
@media (width >= 48rem){.flow{grid-template-columns:1fr auto 1fr auto 1fr}}
.flow-node{background:var(--color-surface);border:1px solid var(--color-line);border-radius:24px;padding:clamp(20px,2.2vw,28px)}
.flow-node h3{margin:0 0 8px}
.flow-node p{margin:0;font-size:15.5px;color:var(--color-text)}
.flow-node .k{display:block;font-family:var(--font-mono);font-size:12.5px;color:var(--color-muted);margin-bottom:20px}
.flow-node.mid{background:var(--color-sand);border-color:transparent}
.flow-arrow{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;
 font-family:var(--font-mono);font-size:12px;color:var(--color-muted);text-align:center;padding:4px 8px}
.flow-arrow b{font-family:var(--font-sans);font-weight:400;font-size:20px;line-height:1;color:var(--color-ink)}
@media (width < 48rem){.flow-arrow b{transform:rotate(90deg)}}
`;

export const THEME_CSS = FONT_FACES + TOKENS + BASE + HEADER_FOOTER + COMPONENTS + LAYOUT + MOTION + DEMO + BLOCKS;

/** Shared by every page here, so the two cannot drift apart. */
export const esc = (v: string): string =>
  v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
   .replace(/"/g, "&quot;").replace(/'/g, "&#39;");

/**
 * Star counts are rendered the way GitHub renders them — 1200 as "1.2k" — so
 * the pill stays the same width as the number grows.
 */
export function formatStars(count: number): string {
  if (!Number.isFinite(count) || count < 0) return "";
  if (count < 1000) return String(Math.round(count));
  const thousands = count / 1000;
  return `${thousands < 10 ? thousands.toFixed(1).replace(/\.0$/, "") : Math.round(thousands)}k`;
}

/**
 * The repo link for the header. `stars` omitted — or unavailable because
 * GitHub could not be reached — renders the link with no counter rather than a
 * zero, which would read as a real and unflattering number.
 */
export function repoLink(repoUrl: string, stars?: number): string {
  const slug = repoUrl.replace(/^https?:\/\/(www\.)?github\.com\//i, "").replace(/\/+$/, "");
  const label = slug && slug !== repoUrl ? slug : "GitHub";
  const formatted = typeof stars === "number" ? formatStars(stars) : "";
  const counter = formatted
    ? `<span class="gh-stars">${STAR_MARK}${esc(formatted)}</span>`
    : "";
  const aria = formatted
    ? `${label} on GitHub, ${stars} ${stars === 1 ? "star" : "stars"}`
    : `${label} on GitHub`;
  return `<a class="gh" href="${esc(repoUrl)}" rel="noopener" aria-label="${esc(aria)}">` +
    `${GITHUB_MARK}<span class="gh-label">${esc(label)}</span>${counter}</a>`;
}

/**
 * Where a page's Markdown lives: /claude.md for /claude, and /index.md for the
 * root. A path suffix rather than a query string so it is an ordinary
 * cacheable URL that a link can point at.
 */
export function markdownPathFor(path: string): string {
  return path === "/" ? "/index.md" : `${path}.md`;
}

export interface ShellOptions {
  title: string;
  description?: string;
  /** Rendered inside <main>. */
  body: string;
  repoUrl?: string;
  stars?: number;
  contactEmail?: string;
  /** Keeps the OAuth-facing pages out of the index. */
  noindex?: boolean;
  /**
   * Absolute URL of this page, used for canonical and og:url. Omitted unless
   * the deployment published a real one — see canonicalBase.
   */
  canonical?: string;
  /** Structured data objects, emitted as application/ld+json. */
  jsonLd?: unknown[];
  /**
   * Where this page's Markdown representation lives. Advertised as
   * <link rel="alternate" type="text/markdown"> for the crawlers that read the
   * DOM; the same pointer goes out as an HTTP Link header for fetchers that
   * never read the body (see http.ts).
   */
  markdownPath?: string;
  /** This page's path, to mark the header nav. */
  path?: string;
}

export interface Crumb {
  label: string;
  /** Omitted on the current page, which is not linked. */
  path?: string;
}

/** The visible breadcrumb trail; pages pair it with breadcrumbJsonLd(). */
export function crumbs(trail: Crumb[]): string {
  const items = trail
    .map((c) => (c.path ? `<li><a href="${esc(c.path)}">${esc(c.label)}</a></li>` : `<li aria-current="page">${esc(c.label)}</li>`))
    .join("");
  return `<ol class="crumbs" aria-label="Breadcrumb">${items}</ol>`;
}

/** BreadcrumbList for a trail, or nothing when there is no public origin to name. */
export function breadcrumbJsonLd(trail: Crumb[], base: string | undefined, currentPath: string): unknown[] {
  if (!base) return [];
  return [{
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.label,
      item: `${base}${c.path ?? currentPath}`,
    })),
  }];
}

/**
 * The origin to build absolute URLs from, or undefined when there isn't a
 * trustworthy one.
 *
 * publicUrl falls back to `http://127.0.0.1:8787` when GSC_PUBLIC_URL is unset,
 * and pointing a canonical, og:url or sitemap at that is worse than emitting
 * nothing: it would tell a crawler the page's real address is a loopback
 * address. So absolute-URL metadata is gated on an https origin, which only a
 * genuinely published deployment has.
 */
export function canonicalBase(publicUrl: string): string | undefined {
  try {
    const url = new URL(publicUrl);
    return url.protocol === "https:" ? url.origin : undefined;
  } catch {
    return undefined;
  }
}

/** The header nav: four destinations, each inked while any of its pages is open. */
const NAV: { label: string; path: string; match: string[] }[] = [
  { label: "Tools", path: "/tools", match: ["/tools", "/ai-mode-queries"] },
  { label: "Connect", path: "/claude", match: ["/claude", "/claude-code", "/self-host"] },
  { label: "Compare", path: "/compare", match: ["/compare"] },
  { label: "Questions", path: "/faq", match: ["/faq"] },
];

export function shell(o: ShellOptions): string {
  // og:image needs an absolute URL, so like the canonical it is only emitted
  // when the deployment has a real https origin to build one from.
  const origin = o.canonical ? new URL(o.canonical).origin : undefined;
  const social = o.canonical && origin
    ? [
        `<link rel="canonical" href="${esc(o.canonical)}">`,
        `<meta property="og:type" content="website">`,
        `<meta property="og:site_name" content="${esc(PRODUCT_NAME)}">`,
        `<meta property="og:title" content="${esc(o.title)}">`,
        o.description ? `<meta property="og:description" content="${esc(o.description)}">` : "",
        `<meta property="og:url" content="${esc(o.canonical)}">`,
        `<meta property="og:image" content="${esc(origin + ASSETS.ogImage)}">`,
        `<meta property="og:image:width" content="1200">`,
        `<meta property="og:image:height" content="630">`,
        `<meta property="og:image:alt" content="${esc(PRODUCT_NAME)}: read-only, every property, open source">`,
        `<meta name="twitter:card" content="summary_large_image">`,
      ].filter(Boolean).join("")
    : "";

  // Relative, so they work on any deployment. /favicon.ico is also served at
  // the root for clients that request it without reading the markup.
  const icons = [
    `<link rel="icon" href="/favicon.ico" sizes="48x48">`,
    `<link rel="icon" href="${ASSETS.icon192}" type="image/png" sizes="192x192">`,
    `<link rel="apple-touch-icon" href="${ASSETS.appleTouchIcon}">`,
  ].join("");

  // A <script> body is raw text, so HTML entities are NOT decoded inside it —
  // running this through esc() would emit `&quot;` and produce invalid JSON that
  // no consumer can read. Escaping `<` as the JSON string escape \u003c is both
  // valid JSON and enough to make `</script>` unrepresentable, which is the only
  // way markup could break out. JSON-LD is a data block rather than executable
  // script, so `default-src 'none'` permits it — verified in a browser.
  const structured = (o.jsonLd ?? [])
    .map((d) => `<script type="application/ld+json">${JSON.stringify(d).replace(/</g, "\\u003c")}</script>`)
    .join("");

  const head = [
    `<meta charset="utf-8">`,
    `<meta name="viewport" content="width=device-width,initial-scale=1">`,
    `<title>${esc(o.title)}</title>`,
    o.description ? `<meta name="description" content="${esc(o.description)}">` : "",
    o.noindex ? `<meta name="robots" content="noindex">` : "",
    o.markdownPath ? `<link rel="alternate" type="text/markdown" href="${esc(o.markdownPath)}">` : "",
    social,
    icons,
    `<style>${THEME_CSS}</style>`,
    structured,
  ].filter(Boolean).join("");

  const repo = o.repoUrl ? repoLink(o.repoUrl, o.stars) : "";
  const contact = o.contactEmail
    ? `<li><a class="ul" href="mailto:${esc(o.contactEmail)}">${esc(o.contactEmail)}</a></li>`
    : "";
  const repoFoot = o.repoUrl
    ? `<li><a class="ul" href="${esc(o.repoUrl)}" rel="noopener">Source on GitHub</a></li>`
    : "";
  const navLinks = NAV
    .map((n) => {
      const on = o.path !== undefined && n.match.some((m) => o.path === m || o.path!.startsWith(`${m}/`));
      return `<a class="nl${on ? " nl-cur" : ""}" href="${n.path}"${on ? ' aria-current="page"' : ""}>${n.label}</a>`;
    })
    .join("");

  return `<!doctype html><html lang="en"><head>${head}</head><body>
<header class="hdr"><div class="container hdr-in">
<a class="brand" href="/"><img class="site-logo" src="/img/k-o-pro.png" width="649" height="274" alt="k-o.pro"><span class="brand-sub">Search Console MCP</span></a>
<nav class="hdr-nav" aria-label="Main">${navLinks}</nav>
${repo}
</div></header>
<main>${o.body}</main>
<footer class="site-foot"><div class="container foot-in">
<div>
<p class="foot-label">Guides</p>
<ul class="foot-links">
${GUIDES.map((g) => `<li><a class="ul" href="${esc(g.path)}">${esc(g.label)}</a></li>`).join("\n")}
</ul>
</div>
<div>
<p class="foot-label">Project</p>
<ul class="foot-links">
<li><a class="ul" href="/">Overview</a></li>
<li><a class="ul" href="/privacy">Privacy</a></li>
<li><a class="ul" href="/llms.txt">llms.txt</a></li>
${repoFoot}${contact}
<li><a class="ul" href="https://k-o.pro" rel="noopener">k-o.pro</a></li>
</ul>
</div>
<div class="foot-meta">
<p class="note">Not affiliated with or endorsed by Google or Anthropic.
&ldquo;Google&rdquo; and &ldquo;Google Search Console&rdquo; are trademarks of Google LLC.</p>
<span>&copy; ${SITE_UPDATED.slice(0, 4)} Oleksii Khoroshun &middot; Kyiv</span>
</div>
</div></footer>
</body></html>`;
}
