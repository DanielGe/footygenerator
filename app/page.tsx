import Link from "next/link";

const navLinks = [
  { href: "/editor", label: "Launch Editor" },
  { href: "/templates", label: "Template Browser" }
];

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-12 bg-gradient-to-b from-pitch-900 via-slate-950 to-slate-900 px-6 py-24 text-center">
      <div className="flex max-w-3xl flex-col gap-6">
        <span className="text-sm uppercase tracking-[0.4em] text-pitch-300">Sports Content Generator</span>
        <h1 className="text-5xl font-black leading-tight md:text-6xl">
          Build matchday graphics, sponsor activations, and animated lineups in minutes.
        </h1>
        <p className="text-lg text-slate-300">
          A Canva-style editor tuned for football clubs, leagues, and media teams. Craft layered visuals, animate with
          GSAP, and export social-ready assets without leaving the browser.
        </p>
        <div className="flex items-center justify-center gap-4">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-full bg-pitch-500 px-6 py-3 text-sm font-semibold uppercase tracking-wide transition hover:bg-pitch-400"
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>
      <div className="flex w-full max-w-4xl flex-wrap items-center justify-center gap-3 text-xs uppercase tracking-[0.3em] text-slate-500">
        {[
          "Fabric.js",
          "MobX",
          "GSAP",
          "Supabase",
          "FFmpeg.wasm",
          "Tailwind",
          "Shadcn/UI"
        ].map((item) => (
          <span key={item} className="rounded-full border border-slate-800 px-3 py-1">
            {item}
          </span>
        ))}
      </div>
    </main>
  );
}
