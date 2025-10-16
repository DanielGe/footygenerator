import type { TemplateAnimationPreset, TemplateField } from "@/lib/types/templates";

const generateId = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : Math.random().toString(36).slice(2));

export type MockAsset = {
  id: string;
  name: string;
  category: string;
  tags: string[];
  file_url: string;
  created_at: string;
};

export type MockTemplate = {
  id: string;
  name: string;
  category: string;
  subtype: string;
  description: string | null;
  aspect_ratio: string | null;
  width: number | null;
  height: number | null;
  preview_url: string | null;
  animation_presets: TemplateAnimationPreset[] | null;
  fields: TemplateField[];
  layers: CanvasSnapshot;
  created_at: string;
};

export type MockStanding = {
  id: string;
  team_name: string;
  logo_url: string | null;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  goals_for: number;
  goals_against: number;
  points: number;
  created_at: string;
};

export type MockMatch = {
  id: string;
  home_team: string;
  away_team: string;
  date: string;
  score_home: number;
  score_away: number;
  events: Array<{ minute: number; type: string; player: string }>;
  created_at: string;
};

const now = () => new Date().toISOString();

const backgroundRect = (id: string, width: number, height: number, color: string, name = "Background") => ({
  type: "rect",
  version: "6.0.0",
  originX: "left",
  originY: "top",
  left: 0,
  top: 0,
  width,
  height,
  fill: color,
  stroke: null,
  strokeWidth: 1,
  scaleX: 1,
  scaleY: 1,
  angle: 0,
  opacity: 1,
  footyId: id,
  name
});

const makeRect = (id: string, props: Record<string, unknown> = {}) => ({
  type: "rect",
  version: "6.0.0",
  originX: "left",
  originY: "top",
  left: 0,
  top: 0,
  width: 100,
  height: 100,
  fill: "#1f2937",
  stroke: null,
  strokeWidth: 1,
  rx: 0,
  ry: 0,
  scaleX: 1,
  scaleY: 1,
  angle: 0,
  opacity: 1,
  footyId: id,
  name: typeof props.name === "string" ? props.name : "Shape",
  ...props,
  name: typeof props.name === "string" ? props.name : "Shape"
});

const makeTextbox = (id: string, text: string, props: Record<string, unknown> = {}) => ({
  type: "textbox",
  version: "6.0.0",
  text,
  width: 600,
  height: 120,
  splitByGrapheme: false,
  direction: "ltr",
  textAlign: "center",
  styles: {},
  fontSize: 64,
  fontWeight: 700,
  fontFamily: "Inter",
  lineHeight: 1.1,
  charSpacing: 0,
  fill: "#f8fafc",
  opacity: 1,
  left: 240,
  top: 120,
  footyId: id,
  name: typeof props.name === "string" ? props.name : text,
  ...props,
  name: typeof props.name === "string" ? props.name : text
});

type FabricObjectSeed = ReturnType<typeof makeRect> | ReturnType<typeof makeTextbox>;

const createTemplate = ({
  id,
  name,
  category,
  subtype,
  description,
  width,
  height,
  aspectRatio,
  background,
  objects,
  preview,
  animationPresets,
  fields
}: {
  id?: string;
  name: string;
  category: string;
  subtype: string;
  description: string;
  width: number;
  height: number;
  aspectRatio: string;
  background: string;
  objects: FabricObjectSeed[];
  preview?: string | null;
  animationPresets?: TemplateAnimationPreset[];
  fields: TemplateField[];
}): MockTemplate => ({
  id: id ?? generateId(),
  name,
  category,
  subtype,
  description,
  aspect_ratio: aspectRatio,
  width,
  height,
  preview_url: preview ?? null,
  animation_presets: animationPresets ?? null,
  fields,
  created_at: now(),
  layers: {
    version: "6.0.0",
    objects: [backgroundRect(generateId(), width, height, background), ...objects]
  }
});

const lineupTemplate = createTemplate({
  id: "template-matchday-lineup-433",
  name: "Matchday Lineup",
  category: "sports",
  subtype: "lineup",
  description: "Plug-and-play lineup card with formation and player slots.",
  width: 1080,
  height: 1350,
  aspectRatio: "4:5",
  background: "#0f172a",
  objects: [
    makeTextbox("lineup-heading", "Matchday XI", { left: 120, top: 80, width: 840, fontSize: 92, textAlign: "left" }),
    makeTextbox("lineup-formation", "4-3-3 Formation", { left: 120, top: 200, width: 840, fontSize: 52, fill: "#60a5fa", textAlign: "left" }),
    makeRect("lineup-pitch", {
      left: 120,
      top: 320,
      width: 840,
      height: 720,
      rx: 32,
      ry: 32,
      fill: "#1e293b",
      name: "Pitch"
    }),
    makeTextbox("lineup-player-1", "GK • Ramsdale", { left: 160, top: 360, width: 760, fontSize: 44, textAlign: "left" }),
    makeTextbox("lineup-player-2", "RB • White", { left: 160, top: 430, width: 760, fontSize: 44, textAlign: "left" }),
    makeTextbox("lineup-player-3", "CB • Saliba", { left: 160, top: 500, width: 760, fontSize: 44, textAlign: "left" }),
    makeTextbox("lineup-player-4", "CB • Gabriel", { left: 160, top: 570, width: 760, fontSize: 44, textAlign: "left" }),
    makeTextbox("lineup-player-5", "LB • Zinchenko", { left: 160, top: 640, width: 760, fontSize: 44, textAlign: "left" }),
    makeTextbox("lineup-player-6", "CM • Rice", { left: 160, top: 710, width: 760, fontSize: 44, textAlign: "left" }),
    makeTextbox("lineup-player-7", "CM • Odegaard", { left: 160, top: 780, width: 760, fontSize: 44, textAlign: "left" }),
    makeTextbox("lineup-player-8", "CM • Havertz", { left: 160, top: 850, width: 760, fontSize: 44, textAlign: "left" }),
    makeTextbox("lineup-player-9", "RW • Saka", { left: 160, top: 920, width: 760, fontSize: 44, textAlign: "left" }),
    makeTextbox("lineup-player-10", "LW • Martinelli", { left: 160, top: 990, width: 760, fontSize: 44, textAlign: "left" }),
    makeTextbox("lineup-player-11", "ST • Gabriel Jesus", { left: 160, top: 1060, width: 760, fontSize: 44, textAlign: "left" })
  ],
  animationPresets: [
    {
      label: "Hero Fade",
      type: "hero-fade",
      settings: { duration: 1.2, direction: "up" }
    }
  ],
  fields: [
    { id: "formation", label: "Formation", type: "text", targetId: "lineup-formation" },
    { id: "player-1", label: "Goalkeeper", type: "text", targetId: "lineup-player-1" },
    { id: "player-2", label: "Right Back", type: "text", targetId: "lineup-player-2" },
    { id: "player-3", label: "Centre Back 1", type: "text", targetId: "lineup-player-3" },
    { id: "player-4", label: "Centre Back 2", type: "text", targetId: "lineup-player-4" },
    { id: "player-5", label: "Left Back", type: "text", targetId: "lineup-player-5" },
    { id: "player-6", label: "Midfielder 1", type: "text", targetId: "lineup-player-6" },
    { id: "player-7", label: "Midfielder 2", type: "text", targetId: "lineup-player-7" },
    { id: "player-8", label: "Midfielder 3", type: "text", targetId: "lineup-player-8" },
    { id: "player-9", label: "Right Wing", type: "text", targetId: "lineup-player-9" },
    { id: "player-10", label: "Left Wing", type: "text", targetId: "lineup-player-10" },
    { id: "player-11", label: "Striker", type: "text", targetId: "lineup-player-11" }
  ]
});

const lineup442Template = createTemplate({
  id: "template-matchday-lineup-442",
  name: "Matchday Lineup 4-4-2",
  category: "sports",
  subtype: "lineup",
  description: "Locked 4-4-2 layout with paired forward line and balanced midfield.",
  width: 1080,
  height: 1350,
  aspectRatio: "4:5",
  background: "#0b1426",
  objects: [
    makeTextbox("lineup442-heading", "Matchday XI", { left: 120, top: 80, width: 840, fontSize: 90, textAlign: "left" }),
    makeTextbox("lineup442-formation", "4-4-2 Formation", { left: 120, top: 190, width: 840, fontSize: 54, fill: "#38bdf8", textAlign: "left" }),
    makeRect("lineup442-pitch", {
      left: 120,
      top: 300,
      width: 840,
      height: 780,
      rx: 36,
      ry: 36,
      fill: "#14223b",
      name: "Pitch"
    }),
    makeTextbox("lineup442-player-1", "GK • Player One", { left: 160, top: 340, width: 760, fontSize: 44, textAlign: "left" }),
    makeTextbox("lineup442-player-2", "RB • Player Two", { left: 160, top: 420, width: 360, fontSize: 44, textAlign: "left" }),
    makeTextbox("lineup442-player-3", "CB • Player Three", { left: 560, top: 420, width: 360, fontSize: 44, textAlign: "left" }),
    makeTextbox("lineup442-player-4", "CB • Player Four", { left: 160, top: 490, width: 360, fontSize: 44, textAlign: "left" }),
    makeTextbox("lineup442-player-5", "LB • Player Five", { left: 560, top: 490, width: 360, fontSize: 44, textAlign: "left" }),
    makeTextbox("lineup442-player-6", "RM • Player Six", { left: 160, top: 590, width: 360, fontSize: 44, textAlign: "left" }),
    makeTextbox("lineup442-player-7", "CM • Player Seven", { left: 560, top: 590, width: 360, fontSize: 44, textAlign: "left" }),
    makeTextbox("lineup442-player-8", "CM • Player Eight", { left: 160, top: 660, width: 360, fontSize: 44, textAlign: "left" }),
    makeTextbox("lineup442-player-9", "LM • Player Nine", { left: 560, top: 660, width: 360, fontSize: 44, textAlign: "left" }),
    makeTextbox("lineup442-player-10", "ST • Player Ten", { left: 260, top: 760, width: 320, fontSize: 48, textAlign: "left" }),
    makeTextbox("lineup442-player-11", "ST • Player Eleven", { left: 560, top: 760, width: 320, fontSize: 48, textAlign: "left" })
  ],
  animationPresets: [
    {
      label: "Hero Fade",
      type: "hero-fade",
      settings: { duration: 1.2, direction: "up" }
    }
  ],
  fields: [
    { id: "lineup442-formation", label: "Formation", type: "text", targetId: "lineup442-formation" },
    { id: "lineup442-player-1", label: "Goalkeeper", type: "text", targetId: "lineup442-player-1" },
    { id: "lineup442-player-2", label: "Right Back", type: "text", targetId: "lineup442-player-2" },
    { id: "lineup442-player-3", label: "Centre Back 1", type: "text", targetId: "lineup442-player-3" },
    { id: "lineup442-player-4", label: "Centre Back 2", type: "text", targetId: "lineup442-player-4" },
    { id: "lineup442-player-5", label: "Left Back", type: "text", targetId: "lineup442-player-5" },
    { id: "lineup442-player-6", label: "Right Midfield", type: "text", targetId: "lineup442-player-6" },
    { id: "lineup442-player-7", label: "Centre Midfield 1", type: "text", targetId: "lineup442-player-7" },
    { id: "lineup442-player-8", label: "Centre Midfield 2", type: "text", targetId: "lineup442-player-8" },
    { id: "lineup442-player-9", label: "Left Midfield", type: "text", targetId: "lineup442-player-9" },
    { id: "lineup442-player-10", label: "Striker 1", type: "text", targetId: "lineup442-player-10" },
    { id: "lineup442-player-11", label: "Striker 2", type: "text", targetId: "lineup442-player-11" }
  ]
});

const finalScoreTemplate = createTemplate({
  id: "template-fulltime-score",
  name: "Full Time Score",
  category: "sports",
  subtype: "score",
  description: "Bold result card with fixed layout and sponsor-ready slots.",
  width: 1080,
  height: 1080,
  aspectRatio: "1:1",
  background: "#1a2a6c",
  objects: [
    makeRect("score-banner", {
      left: 120,
      top: 140,
      width: 840,
      height: 160,
      rx: 24,
      ry: 24,
      fill: "#facc15",
      opacity: 0.12,
      name: "Banner"
    }),
    makeTextbox("score-heading", "FULL TIME", { left: 120, top: 160, width: 840, fontSize: 70, fill: "#facc15" }),
    makeRect("score-home-logo", { left: 140, top: 320, width: 160, height: 160, rx: 80, ry: 80, fill: "#facc15", name: "Home Logo" }),
    makeRect("score-away-logo", { left: 780, top: 320, width: 160, height: 160, rx: 80, ry: 80, fill: "#facc15", name: "Away Logo" }),
    makeTextbox("score-home-name", "Arsenal", { left: 320, top: 340, width: 260, fontSize: 88, textAlign: "left" }),
    makeTextbox("score-home-value", "3", { left: 520, top: 320, width: 120, fontSize: 200, textAlign: "center" }),
    makeTextbox("score-away-value", "1", { left: 640, top: 320, width: 120, fontSize: 200, textAlign: "center" }),
    makeTextbox("score-away-name", "Chelsea", { left: 700, top: 340, width: 260, fontSize: 88, textAlign: "right" }),
    makeTextbox("score-strap", "Saka 23' • Odegaard 55' • Jesus 78'", { left: 140, top: 620, width: 800, fontSize: 40, fill: "#e2e8f0" }),
    makeTextbox("score-date", "22 Sep 2025", { left: 140, top: 700, width: 800, fontSize: 36, fill: "#bcd3ff" })
  ],
  animationPresets: [
    {
      label: "Score Reveal",
      type: "score-reveal",
      settings: { direction: "up", duration: 1.5, easing: "power2.out" }
    }
  ],
  fields: [
    { id: "home-name", label: "Home Team", type: "text", targetId: "score-home-name" },
    { id: "home-score", label: "Home Score", type: "number", targetId: "score-home-value" },
    { id: "away-name", label: "Away Team", type: "text", targetId: "score-away-name" },
    { id: "away-score", label: "Away Score", type: "number", targetId: "score-away-value" },
    { id: "match-date", label: "Match Date", type: "datetime", targetId: "score-date" },
    { id: "score-notes", label: "Scorers / Notes", type: "textarea", targetId: "score-strap", helperText: "List scorers, assists, or key events." },
    { id: "home-logo", label: "Home Logo", type: "image", targetId: "score-home-logo", mask: "circle" },
    { id: "away-logo", label: "Away Logo", type: "image", targetId: "score-away-logo", mask: "circle" }
  ]
});

const finalScoreHighlightTemplate = createTemplate({
  id: "template-fulltime-highlight",
  name: "Full Time Highlight",
  category: "sports",
  subtype: "score",
  description: "Winner-highlighted scorecard with crest cutouts and hero banner.",
  width: 1080,
  height: 1080,
  aspectRatio: "1:1",
  background: "#020617",
  objects: [
    makeTextbox("score-highlight-title", "FULL TIME", { left: 120, top: 120, width: 840, fontSize: 72, textAlign: "center", fill: "#facc15" }),
    makeRect("score-highlight-home-panel", { left: 140, top: 260, width: 360, height: 320, rx: 32, ry: 32, fill: "#1f8d51", name: "Home Panel" }),
    makeRect("score-highlight-away-panel", { left: 580, top: 260, width: 360, height: 320, rx: 32, ry: 32, fill: "#1e293b", name: "Away Panel" }),
    makeRect("score-highlight-home-logo", { left: 170, top: 290, width: 120, height: 120, rx: 60, ry: 60, fill: "#0f172a", name: "Home Logo" }),
    makeRect("score-highlight-away-logo", { left: 610, top: 290, width: 120, height: 120, rx: 60, ry: 60, fill: "#0f172a", name: "Away Logo" }),
    makeTextbox("score-highlight-home-name", "Arsenal", { left: 170, top: 430, width: 300, fontSize: 56, textAlign: "left" }),
    makeTextbox("score-highlight-away-name", "Chelsea", { left: 610, top: 430, width: 300, fontSize: 56, textAlign: "left", fill: "#e2e8f0" }),
    makeTextbox("score-highlight-home-score", "2", { left: 320, top: 320, width: 120, fontSize: 160, textAlign: "center" }),
    makeTextbox("score-highlight-away-score", "1", { left: 760, top: 320, width: 120, fontSize: 160, textAlign: "center" }),
    makeTextbox("score-highlight-badge", "HOME WIN", { left: 140, top: 210, width: 200, fontSize: 40, textAlign: "left", fill: "#0f172a" }),
    makeTextbox("score-highlight-headline", "Gunners take the derby", { left: 120, top: 630, width: 840, fontSize: 58, textAlign: "center", fill: "#facc15" }),
    makeTextbox("score-highlight-strap", "Saka 22' • Jesus 78'", { left: 120, top: 700, width: 840, fontSize: 40, textAlign: "center", fill: "#cbd5f5" }),
    makeTextbox("score-highlight-meta", "Premier League • Matchweek 28 • Emirates Stadium", {
      left: 140,
      top: 770,
      width: 800,
      fontSize: 34,
      textAlign: "center",
      fill: "#94a3b8"
    })
  ],
  animationPresets: [
    {
      label: "Score Reveal",
      type: "score-reveal",
      settings: { duration: 1.4, direction: "up" }
    }
  ],
  fields: [
    { id: "score-highlight-home-name", label: "Home Team", type: "text", targetId: "score-highlight-home-name" },
    { id: "score-highlight-home-score", label: "Home Score", type: "number", targetId: "score-highlight-home-score" },
    { id: "score-highlight-away-name", label: "Away Team", type: "text", targetId: "score-highlight-away-name" },
    { id: "score-highlight-away-score", label: "Away Score", type: "number", targetId: "score-highlight-away-score" },
    { id: "score-highlight-badge", label: "Outcome Badge", type: "text", targetId: "score-highlight-badge", helperText: "Example: HOME WIN, AWAY WIN, ALL SQUARE" },
    { id: "score-highlight-headline", label: "Headline", type: "text", targetId: "score-highlight-headline" },
    { id: "score-highlight-strap", label: "Scorers / Notes", type: "textarea", targetId: "score-highlight-strap" },
    { id: "score-highlight-meta", label: "Competition Details", type: "text", targetId: "score-highlight-meta" },
    { id: "score-highlight-home-logo", label: "Home Logo", type: "image", targetId: "score-highlight-home-logo", mask: "circle" },
    { id: "score-highlight-away-logo", label: "Away Logo", type: "image", targetId: "score-highlight-away-logo", mask: "circle" }
  ]
});

const hypeStoryTemplate = createTemplate({
  id: "template-prematch-story",
  name: "Pre-Match Story",
  category: "sports",
  subtype: "story",
  description: "Vertical hype card with hero cutout and match info.",
  width: 1080,
  height: 1920,
  aspectRatio: "9:16",
  background: "#0f172a",
  objects: [
    makeRect("hype-gradient", {
      left: 0,
      top: 0,
      width: 1080,
      height: 1920,
      fill: "#0f172a"
    }),
    makeRect("hype-hero-slot", {
      left: 80,
      top: 220,
      width: 920,
      height: 560,
      rx: 48,
      ry: 48,
      fill: "#1f8d51",
      name: "Hero Image"
    }),
    makeTextbox("hype-badge", "MATCHDAY", { left: 80, top: 120, width: 920, fontSize: 120 }),
    makeTextbox("hype-opponent", "ARSENAL VS CHELSEA", { left: 80, top: 820, width: 920, fontSize: 72 }),
    makeTextbox("hype-details", "Emirates Stadium • 18:30", { left: 80, top: 940, width: 920, fontSize: 44, fill: "#cbd5f5" }),
    makeTextbox("hype-sponsor", "Presented by NorthBank Energy", { left: 80, top: 1100, width: 920, fontSize: 36, fill: "#94a3b8" })
  ],
  animationPresets: [
    {
      label: "Hero Fade In",
      type: "hero-fade",
      settings: { duration: 1.2, direction: "up" }
    }
  ],
  fields: [
    { id: "story-opponent", label: "Fixture", type: "text", targetId: "hype-opponent" },
    { id: "story-details", label: "Kick-off & Venue", type: "text", targetId: "hype-details" },
    { id: "story-sponsor", label: "Sponsor Line", type: "text", targetId: "hype-sponsor" },
    { id: "story-hero", label: "Hero Photo", type: "image", targetId: "hype-hero-slot", mask: "diagonal" }
  ]
});

const matchPosterTemplate = createTemplate({
  id: "template-matchday-poster",
  name: "Matchday Poster",
  category: "sports",
  subtype: "story",
  description: "Instagram post ratio hype sheet with locked hero slot and sponsor zone.",
  width: 1080,
  height: 1350,
  aspectRatio: "4:5",
  background: "#0b1323",
  objects: [
    makeTextbox("poster-kicker", "MATCHDAY", { left: 120, top: 120, width: 840, fontSize: 62, textAlign: "left", fill: "#38bdf8" }),
    makeTextbox("poster-headline", "Arsenal vs Chelsea", { left: 120, top: 200, width: 840, fontSize: 88, textAlign: "left" }),
    makeTextbox("poster-subheadline", "Sunday 18:30 • Emirates Stadium", { left: 120, top: 320, width: 840, fontSize: 40, textAlign: "left", fill: "#cbd5f5" }),
    makeRect("poster-hero-slot", { left: 120, top: 380, width: 840, height: 520, rx: 48, ry: 48, fill: "#1f2937", name: "Hero Slot" }),
    makeRect("poster-home-logo", { left: 120, top: 960, width: 140, height: 140, rx: 70, ry: 70, fill: "#111c33", name: "Home Logo" }),
    makeRect("poster-away-logo", { left: 820, top: 960, width: 140, height: 140, rx: 70, ry: 70, fill: "#111c33", name: "Away Logo" }),
    makeTextbox("poster-callout", "Presented by NorthBank Energy", { left: 120, top: 1120, width: 840, fontSize: 44, textAlign: "left", fill: "#94a3b8" }),
    makeTextbox("poster-hashtag", "#WeAreTheArsenal", { left: 120, top: 1190, width: 840, fontSize: 36, textAlign: "left", fill: "#38bdf8" })
  ],
  animationPresets: [
    {
      label: "Hero Fade",
      type: "hero-fade",
      settings: { duration: 1, direction: "up" }
    }
  ],
  fields: [
    { id: "poster-headline", label: "Fixture", type: "text", targetId: "poster-headline" },
    { id: "poster-subheadline", label: "Match Details", type: "text", targetId: "poster-subheadline" },
    { id: "poster-callout", label: "Sponsor Callout", type: "text", targetId: "poster-callout" },
    { id: "poster-hashtag", label: "Hashtag", type: "text", targetId: "poster-hashtag" },
    { id: "poster-hero-slot", label: "Hero Photo", type: "image", targetId: "poster-hero-slot", mask: "diagonal" },
    { id: "poster-home-logo", label: "Home Logo", type: "image", targetId: "poster-home-logo", mask: "circle" },
    { id: "poster-away-logo", label: "Away Logo", type: "image", targetId: "poster-away-logo", mask: "circle" }
  ]
});

const sponsorCarouselTemplate = createTemplate({
  id: "template-sponsor-spotlight",
  name: "Sponsor Spotlight",
  category: "sponsor",
  subtype: "activation",
  description: "Partner shoutout with fixed logo slots and headline.",
  width: 1920,
  height: 1080,
  aspectRatio: "16:9",
  background: "#111827",
  objects: [
    makeTextbox("sponsor-headline", "Powered by our partners", { left: 200, top: 120, width: 1520, fontSize: 80, textAlign: "left" }),
    makeRect("sponsor-slot-1", { left: 200, top: 280, width: 520, height: 520, rx: 40, ry: 40, fill: "#1f8d51", name: "Sponsor Slot 1" }),
    makeRect("sponsor-slot-2", { left: 760, top: 280, width: 520, height: 520, rx: 40, ry: 40, fill: "#60a5fa", name: "Sponsor Slot 2" }),
    makeRect("sponsor-slot-3", { left: 1320, top: 280, width: 400, height: 520, rx: 40, ry: 40, fill: "#f97316", name: "Sponsor Slot 3" }),
    makeTextbox("sponsor-footer", "Presented by NorthBank Energy", {
      left: 200,
      top: 860,
      width: 1520,
      fontSize: 48,
      textAlign: "left",
      fill: "#94a3b8"
    })
  ],
  animationPresets: [
    {
      label: "Sponsor Loop",
      type: "sponsor-loop",
      settings: { duration: 6, direction: "left" }
    }
  ],
  fields: [
    { id: "sponsor-headline", label: "Headline", type: "text", targetId: "sponsor-headline" },
    { id: "sponsor-footer", label: "Footer Text", type: "text", targetId: "sponsor-footer" },
    { id: "sponsor-logo-1", label: "Logo Slot 1", type: "image", targetId: "sponsor-slot-1", mask: "square" },
    { id: "sponsor-logo-2", label: "Logo Slot 2", type: "image", targetId: "sponsor-slot-2", mask: "square" },
    { id: "sponsor-logo-3", label: "Logo Slot 3", type: "image", targetId: "sponsor-slot-3", mask: "square" }
  ]
});

const landscapeRecapTemplate = createTemplate({
  id: "template-match-recap-landscape",
  name: "Match Recap Landscape",
  category: "sports",
  subtype: "score",
  description: "16:9 recap for X, YouTube, and broadcast screens.",
  width: 1920,
  height: 1080,
  aspectRatio: "16:9",
  background: "#0b1629",
  objects: [
    makeRect("recap-background", { left: 0, top: 0, width: 1920, height: 1080, fill: "#0b1629", name: "Background" }),
    makeRect("recap-hero-slot", { left: 1180, top: 180, width: 600, height: 720, rx: 48, ry: 48, fill: "#1f2937", name: "Hero Slot" }),
    makeTextbox("recap-headline", "FT Arsenal 2-1 Chelsea", { left: 160, top: 220, width: 920, fontSize: 96, textAlign: "left" }),
    makeTextbox("recap-summary", "Saka and Jesus deliver", { left: 160, top: 340, width: 920, fontSize: 56, textAlign: "left", fill: "#cbd5f5" }),
    makeTextbox("recap-detail", "Premier League • Matchweek 28 • Emirates Stadium", { left: 160, top: 420, width: 920, fontSize: 42, textAlign: "left", fill: "#94a3b8" }),
    makeRect("recap-home-logo", { left: 160, top: 500, width: 160, height: 160, rx: 80, ry: 80, fill: "#111c33", name: "Home Logo" }),
    makeRect("recap-away-logo", { left: 360, top: 500, width: 160, height: 160, rx: 80, ry: 80, fill: "#111c33", name: "Away Logo" }),
    makeTextbox("recap-scoreline", "2 - 1", { left: 560, top: 520, width: 320, fontSize: 140, textAlign: "left", fill: "#facc15" }),
    makeTextbox("recap-notes", "Saka 22' • Jesus 78' / Sterling 64'", { left: 160, top: 680, width: 920, fontSize: 44, textAlign: "left", fill: "#e2e8f0" }),
    makeTextbox("recap-cta", "Watch the highlights on Arsenal.com", { left: 160, top: 780, width: 920, fontSize: 40, textAlign: "left", fill: "#38bdf8" })
  ],
  animationPresets: [
    {
      label: "Hero Fade",
      type: "hero-fade",
      settings: { duration: 1, direction: "left" }
    }
  ],
  fields: [
    { id: "recap-headline", label: "Headline", type: "text", targetId: "recap-headline" },
    { id: "recap-summary", label: "Summary", type: "text", targetId: "recap-summary" },
    { id: "recap-detail", label: "Competition Details", type: "text", targetId: "recap-detail" },
    { id: "recap-scoreline", label: "Scoreline", type: "text", targetId: "recap-scoreline" },
    { id: "recap-notes", label: "Goals / Notes", type: "textarea", targetId: "recap-notes" },
    { id: "recap-cta", label: "Call To Action", type: "text", targetId: "recap-cta" },
    { id: "recap-home-logo", label: "Home Logo", type: "image", targetId: "recap-home-logo", mask: "circle" },
    { id: "recap-away-logo", label: "Away Logo", type: "image", targetId: "recap-away-logo", mask: "circle" },
    { id: "recap-hero-slot", label: "Hero Image", type: "image", targetId: "recap-hero-slot", mask: "square" }
  ]
});

const standingsTemplate = createTemplate({
  id: "template-league-standings",
  name: "League Standings",
  category: "sports",
  subtype: "table",
  description: "Editable standings with auto-sort and highlight rows.",
  width: 1080,
  height: 1350,
  aspectRatio: "4:5",
  background: "#020617",
  objects: [
    makeTextbox("table-heading", "Premier League Standings", { left: 120, top: 100, width: 840, fontSize: 82, textAlign: "left" }),
    makeRect("table-backdrop", { left: 120, top: 260, width: 840, height: 920, rx: 28, ry: 28, fill: "#111c33" }),
    makeTextbox("table-header", "POS   CLUB                PTS   GD", { left: 160, top: 300, width: 760, fontSize: 40, fontWeight: 600, textAlign: "left" }),
    makeTextbox("table-rows", "1     Arsenal             65    +43\n2     Man City            63    +34\n3     Liverpool           62    +39\n4     Aston Villa         56    +25\n5     Tottenham           53    +22\n6     Chelsea             49    +19", { left: 160, top: 380, width: 760, fontSize: 44, textAlign: "left" })
  ],
  animationPresets: [
    {
      label: "Table Update",
      type: "league-table",
      settings: { duration: 2.4, highlightRows: 2 }
    }
  ],
  fields: [
    { id: "table-heading", label: "Table Heading", type: "text", targetId: "table-heading" },
    {
      id: "table-rows",
      label: "Rows",
      type: "textarea",
      targetId: "table-rows",
      helperText: "One row per line. Format: POS   CLUB   PTS   GD"
    }
  ]
});

const cutoutShowcaseTemplate = createTemplate({
  id: "template-cutout-showcase",
  name: "Cutout Showcase",
  category: "sports",
  subtype: "cutout",
  description: "Cutout-ready template with square, circular, and diagonal masks pre-applied.",
  width: 1080,
  height: 1350,
  aspectRatio: "4:5",
  background: "#020617",
  objects: [
    makeTextbox("cutout-headline", "Player of the Match", { left: 120, top: 120, width: 840, fontSize: 80, textAlign: "left" }),
    makeTextbox("cutout-subheadline", "Arsenal vs Chelsea • 2-1", { left: 120, top: 200, width: 840, fontSize: 40, textAlign: "left", fill: "#94a3b8" }),
    makeRect("cutout-hero-slot", { left: 120, top: 260, width: 520, height: 640, rx: 48, ry: 48, fill: "#1f2937", name: "Hero Cutout" }),
    makeRect("cutout-circle-slot", { left: 680, top: 320, width: 280, height: 280, rx: 140, ry: 140, fill: "#1f8d51", name: "Circle Mask" }),
    makeRect("cutout-diagonal-slot", { left: 680, top: 640, width: 280, height: 280, rx: 40, ry: 40, fill: "#38bdf8", name: "Diagonal Mask" }),
    makeTextbox("cutout-caption", "Thanks to our presenting partner", { left: 120, top: 940, width: 840, fontSize: 42, textAlign: "left", fill: "#cbd5f5" }),
    makeTextbox("cutout-footer", "#WeAreTheArsenal", { left: 120, top: 1040, width: 840, fontSize: 36, textAlign: "left", fill: "#38bdf8" })
  ],
  animationPresets: [
    {
      label: "Hero Fade",
      type: "hero-fade",
      settings: { duration: 1.1, direction: "up" }
    }
  ],
  fields: [
    { id: "cutout-headline", label: "Headline", type: "text", targetId: "cutout-headline" },
    { id: "cutout-subheadline", label: "Subheadline", type: "text", targetId: "cutout-subheadline" },
    { id: "cutout-caption", label: "Caption", type: "text", targetId: "cutout-caption" },
    { id: "cutout-footer", label: "Footer / Hashtag", type: "text", targetId: "cutout-footer" },
    { id: "cutout-hero-slot", label: "Hero Cutout", type: "image", targetId: "cutout-hero-slot", mask: "square", helperText: "Upload a PNG cutout for the hero image." },
    { id: "cutout-circle-slot", label: "Secondary Photo", type: "image", targetId: "cutout-circle-slot", mask: "circle" },
    { id: "cutout-diagonal-slot", label: "Diagonal Photo", type: "image", targetId: "cutout-diagonal-slot", mask: "diagonal" }
  ]
});

const storySponsorTemplate = createTemplate({
  id: "template-story-sponsor",
  name: "Story Sponsor",
  category: "sponsor",
  subtype: "story",
  description: "Vertical sponsor bumper for Instagram and TikTok stories.",
  width: 1080,
  height: 1920,
  aspectRatio: "9:16",
  background: "#111827",
  objects: [
    makeRect("story-sponsor-panel", { left: 120, top: 260, width: 840, height: 520, rx: 48, ry: 48, fill: "#0ea5e9", name: "Panel" }),
    makeRect("story-sponsor-logo", { left: 340, top: 320, width: 440, height: 240, rx: 40, ry: 40, fill: "#111c33", name: "Logo Slot" }),
    makeTextbox("story-sponsor-headline", "Official Partner", { left: 120, top: 840, width: 840, fontSize: 80, textAlign: "center" }),
    makeTextbox("story-sponsor-cta", "Swipe up to learn more", { left: 120, top: 960, width: 840, fontSize: 44, fill: "#cbd5f5", textAlign: "center" })
  ],
  animationPresets: [
    {
      label: "Sponsor Loop",
      type: "sponsor-loop",
      settings: { duration: 5, direction: "up" }
    }
  ],
  fields: [
    { id: "story-sponsor-headline", label: "Headline", type: "text", targetId: "story-sponsor-headline" },
    { id: "story-sponsor-cta", label: "Call to Action", type: "text", targetId: "story-sponsor-cta" },
    { id: "story-sponsor-logo", label: "Sponsor Logo", type: "image", targetId: "story-sponsor-logo", mask: "square" }
  ]
});

const goalAlertStoryTemplate = createTemplate({
  id: "template-goal-alert-story",
  name: "Goal Alert Story",
  category: "sports",
  subtype: "goal",
  description: "Vertical goal alert with scoreboard, scorer, and sponsor line.",
  width: 1080,
  height: 1920,
  aspectRatio: "9:16",
  background: "#7f1d1d",
  objects: [
    makeRect("goal-alert-overlay", { left: 0, top: 0, width: 1080, height: 1920, fill: "rgba(127, 29, 29, 0.92)", name: "Overlay" }),
    makeTextbox("goal-alert-headline", "GOAL!", { left: 120, top: 240, width: 840, fontSize: 188, textAlign: "center", fontWeight: 900 }),
    makeTextbox("goal-alert-scoreline", "2 - 0", { left: 120, top: 470, width: 840, fontSize: 120, textAlign: "center" }),
    makeTextbox("goal-alert-fixture", "Arsenal vs Spurs", { left: 120, top: 610, width: 840, fontSize: 56, textAlign: "center", fill: "#fcd34d" }),
    makeTextbox("goal-alert-scorer", "Saka 45+1'", { left: 120, top: 700, width: 840, fontSize: 48, textAlign: "center", fill: "#f8fafc" }),
    makeTextbox("goal-alert-competition", "Premier League", { left: 120, top: 790, width: 840, fontSize: 40, textAlign: "center", fill: "#cbd5f5" }),
    makeRect("goal-alert-home-logo", { left: 260, top: 860, width: 160, height: 160, rx: 80, ry: 80, fill: "#fde68a", name: "Home Logo" }),
    makeRect("goal-alert-away-logo", { left: 660, top: 860, width: 160, height: 160, rx: 80, ry: 80, fill: "#fde68a", name: "Away Logo" }),
    makeTextbox("goal-alert-sponsor", "Presented by Emirates", { left: 120, top: 1050, width: 840, fontSize: 38, textAlign: "center", fill: "#fcd34d" }),
    makeTextbox("goal-alert-hashtag", "#WeAreTheArsenal", { left: 120, top: 1120, width: 840, fontSize: 36, textAlign: "center", fill: "#e2e8f0" }),
    makeTextbox("goal-alert-cta", "Watch Live", { left: 120, top: 1200, width: 840, fontSize: 42, textAlign: "center", fill: "#22d3ee" })
  ],
  animationPresets: [
    {
      label: "Score Reveal",
      type: "score-reveal",
      settings: { duration: 1.2, direction: "up" }
    }
  ],
  fields: [
    { id: "goal-alert-headline", label: "Headline", type: "text", targetId: "goal-alert-headline" },
    { id: "goal-alert-fixture", label: "Fixture", type: "text", targetId: "goal-alert-fixture" },
    { id: "goal-alert-competition", label: "Competition", type: "text", targetId: "goal-alert-competition" },
    { id: "goal-alert-scoreline", label: "Scoreline", type: "text", targetId: "goal-alert-scoreline" },
    { id: "goal-alert-scorer", label: "Scorer + Minute", type: "text", targetId: "goal-alert-scorer" },
    { id: "goal-alert-sponsor", label: "Sponsor Line", type: "text", targetId: "goal-alert-sponsor", helperText: "Optional" },
    { id: "goal-alert-hashtag", label: "Hashtags", type: "text", targetId: "goal-alert-hashtag" },
    { id: "goal-alert-cta", label: "CTA Text", type: "text", targetId: "goal-alert-cta", helperText: "Optional" },
    { id: "goal-alert-home-logo", label: "Home Badge", type: "image", targetId: "goal-alert-home-logo", mask: "circle" },
    { id: "goal-alert-away-logo", label: "Away Badge", type: "image", targetId: "goal-alert-away-logo", mask: "circle" }
  ]
});

const matchCountdownStoryTemplate = createTemplate({
  id: "template-match-countdown-story",
  name: "Match Countdown Story",
  category: "sports",
  subtype: "preview",
  description: "Story-sized countdown card with hero image and kick-off info.",
  width: 1080,
  height: 1920,
  aspectRatio: "9:16",
  background: "#0f172a",
  objects: [
    makeRect("countdown-hero", { left: 120, top: 260, width: 840, height: 540, rx: 48, ry: 48, fill: "#1f2937", name: "Hero" }),
    makeTextbox("countdown-headline", "MATCHDAY", { left: 120, top: 120, width: 840, fontSize: 120, textAlign: "left", fill: "#f8fafc" }),
    makeTextbox("countdown-fixture", "Arsenal v Spurs", { left: 120, top: 860, width: 840, fontSize: 72, textAlign: "left", fill: "#e2e8f0" }),
    makeTextbox("countdown-datetime", "Thu 31 Jul • 19:30", { left: 120, top: 940, width: 840, fontSize: 48, textAlign: "left", fill: "#bae6fd" }),
    makeTextbox("countdown-venue", "Kai Tak Stadium, Hong Kong", { left: 120, top: 1010, width: 840, fontSize: 42, textAlign: "left", fill: "#cbd5f5" }),
    makeTextbox("countdown-tagline", "Kick-off in 6 hours", { left: 120, top: 1080, width: 840, fontSize: 46, textAlign: "left", fill: "#38bdf8" }),
    makeTextbox("countdown-sponsor", "Match presented by Emirates", { left: 120, top: 1150, width: 840, fontSize: 40, textAlign: "left", fill: "#fcd34d" }),
    makeTextbox("countdown-hashtag", "#COYG #Matchday", { left: 120, top: 1210, width: 840, fontSize: 38, textAlign: "left", fill: "#e2e8f0" })
  ],
  fields: [
    { id: "countdown-headline", label: "Headline", type: "text", targetId: "countdown-headline" },
    { id: "countdown-fixture", label: "Fixture", type: "text", targetId: "countdown-fixture" },
    { id: "countdown-datetime", label: "Date & Time", type: "text", targetId: "countdown-datetime" },
    { id: "countdown-venue", label: "Venue", type: "text", targetId: "countdown-venue" },
    { id: "countdown-tagline", label: "Tagline", type: "text", targetId: "countdown-tagline" },
    { id: "countdown-sponsor", label: "Sponsor Line", type: "text", targetId: "countdown-sponsor", helperText: "Optional" },
    { id: "countdown-hashtag", label: "Hashtags", type: "text", targetId: "countdown-hashtag" },
    { id: "countdown-hero", label: "Hero Image", type: "image", targetId: "countdown-hero", mask: "diagonal" }
  ]
});

const matchCountdownFeedTemplate = createTemplate({
  id: "template-match-countdown-feed",
  name: "Match Countdown Feed",
  category: "sports",
  subtype: "preview",
  description: "4:5 match preview for Instagram/Facebook feeds.",
  width: 1080,
  height: 1350,
  aspectRatio: "4:5",
  background: "#0b1323",
  objects: [
    makeTextbox("countdown-feed-headline", "MATCHDAY", { left: 120, top: 120, width: 840, fontSize: 102, textAlign: "left", fill: "#f8fafc" }),
    makeTextbox("countdown-feed-fixture", "Arsenal v Spurs", { left: 120, top: 220, width: 840, fontSize: 72, textAlign: "left", fill: "#e2e8f0" }),
    makeRect("countdown-feed-hero", { left: 120, top: 320, width: 840, height: 500, rx: 48, ry: 48, fill: "#1f2937", name: "Hero" }),
    makeTextbox("countdown-feed-datetime", "Thu 31 Jul • 19:30", { left: 120, top: 860, width: 840, fontSize: 48, textAlign: "left", fill: "#bae6fd" }),
    makeTextbox("countdown-feed-venue", "Kai Tak Stadium, Hong Kong", { left: 120, top: 920, width: 840, fontSize: 42, textAlign: "left", fill: "#cbd5f5" }),
    makeTextbox("countdown-feed-tagline", "Kick-off in 6 hours", { left: 120, top: 980, width: 840, fontSize: 44, textAlign: "left", fill: "#38bdf8" }),
    makeTextbox("countdown-feed-sponsor", "Match presented by Emirates", { left: 120, top: 1040, width: 840, fontSize: 40, textAlign: "left", fill: "#fcd34d" }),
    makeTextbox("countdown-feed-hashtag", "#COYG #Matchday", { left: 120, top: 1100, width: 840, fontSize: 38, textAlign: "left", fill: "#e2e8f0" })
  ],
  fields: [
    { id: "countdown-feed-headline", label: "Headline", type: "text", targetId: "countdown-feed-headline" },
    { id: "countdown-feed-fixture", label: "Fixture", type: "text", targetId: "countdown-feed-fixture" },
    { id: "countdown-feed-datetime", label: "Date & Time", type: "text", targetId: "countdown-feed-datetime" },
    { id: "countdown-feed-venue", label: "Venue", type: "text", targetId: "countdown-feed-venue" },
    { id: "countdown-feed-tagline", label: "Tagline", type: "text", targetId: "countdown-feed-tagline" },
    { id: "countdown-feed-sponsor", label: "Sponsor Line", type: "text", targetId: "countdown-feed-sponsor", helperText: "Optional" },
    { id: "countdown-feed-hashtag", label: "Hashtags", type: "text", targetId: "countdown-feed-hashtag" },
    { id: "countdown-feed-hero", label: "Hero Image", type: "image", targetId: "countdown-feed-hero", mask: "diagonal" }
  ]
});

const signingStoryTemplate = createTemplate({
  id: "template-signing-story",
  name: "Signing Announcement Story",
  category: "sports",
  subtype: "signing",
  description: "Vertical signing announcement with hero cutout and CTA.",
  width: 1080,
  height: 1920,
  aspectRatio: "9:16",
  background: "#7f1d1d",
  objects: [
    makeRect("signing-hero", { left: 120, top: 240, width: 840, height: 960, rx: 48, ry: 48, fill: "#1f2937", name: "Hero" }),
    makeTextbox("signing-headline", "WELCOME", { left: 120, top: 120, width: 840, fontSize: 108, textAlign: "left", fill: "#f8fafc" }),
    makeTextbox("signing-shortname", "EZE", { left: 120, top: 1260, width: 840, fontSize: 140, textAlign: "left", fill: "#fcd34d" }),
    makeTextbox("signing-fullname", "Eberechi Eze", { left: 120, top: 1400, width: 840, fontSize: 56, textAlign: "left", fill: "#e2e8f0" }),
    makeTextbox("signing-secondary", "Midfielder signs a four-year deal.", { left: 120, top: 1480, width: 840, fontSize: 44, textAlign: "left", fill: "#cbd5f5" }),
    makeTextbox("signing-cta", "Watch announcement", { left: 120, top: 1560, width: 840, fontSize: 46, textAlign: "left", fill: "#38bdf8" }),
    makeTextbox("signing-hashtag", "#WelcomeEze #AFC", { left: 120, top: 1640, width: 840, fontSize: 40, textAlign: "left", fill: "#e2e8f0" }),
    makeTextbox("signing-sponsor", "Transfer powered by Emirates", { left: 120, top: 1700, width: 840, fontSize: 38, textAlign: "left", fill: "#fcd34d" })
  ],
  fields: [
    { id: "signing-headline", label: "Headline", type: "text", targetId: "signing-headline" },
    { id: "signing-shortname", label: "Preferred Name", type: "text", targetId: "signing-shortname" },
    { id: "signing-fullname", label: "Full Name", type: "text", targetId: "signing-fullname" },
    { id: "signing-secondary", label: "Secondary Line", type: "text", targetId: "signing-secondary" },
    { id: "signing-cta", label: "CTA Text", type: "text", targetId: "signing-cta", helperText: "Optional" },
    { id: "signing-hashtag", label: "Hashtags", type: "text", targetId: "signing-hashtag" },
    { id: "signing-sponsor", label: "Sponsor Line", type: "text", targetId: "signing-sponsor", helperText: "Optional" },
    { id: "signing-hero", label: "Hero Image", type: "image", targetId: "signing-hero", mask: "diagonal" }
  ]
});

const scoreUpdateStoryTemplate = createTemplate({
  id: "template-score-update-story",
  name: "Score Update Story",
  category: "sports",
  subtype: "score",
  description: "Half-time or full-time story with scoreline and detail line.",
  width: 1080,
  height: 1920,
  aspectRatio: "9:16",
  background: "#0f172a",
  objects: [
    makeRect("score-update-hero", { left: 0, top: 0, width: 1080, height: 960, fill: "#0f172a", name: "Hero" }),
    makeTextbox("score-update-headline", "FULL-TIME", { left: 120, top: 120, width: 840, fontSize: 120, textAlign: "center", fill: "#f8fafc" }),
    makeTextbox("score-update-fixture", "Arsenal v Leeds United", { left: 120, top: 260, width: 840, fontSize: 60, textAlign: "center", fill: "#e2e8f0" }),
    makeRect("score-update-home-logo", { left: 200, top: 360, width: 160, height: 160, rx: 80, ry: 80, fill: "#111c33", name: "Home Logo" }),
    makeRect("score-update-away-logo", { left: 720, top: 360, width: 160, height: 160, rx: 80, ry: 80, fill: "#111c33", name: "Away Logo" }),
    makeTextbox("score-update-scoreline", "5 - 0", { left: 120, top: 560, width: 840, fontSize: 160, textAlign: "center", fill: "#facc15" }),
    makeTextbox("score-update-detail", "Arsenal dominate after the break", { left: 120, top: 760, width: 840, fontSize: 44, textAlign: "center", fill: "#cbd5f5" }),
    makeTextbox("score-update-hashtag", "#WeAreTheArsenal", { left: 120, top: 840, width: 840, fontSize: 38, textAlign: "center", fill: "#e2e8f0" }),
    makeTextbox("score-update-sponsor", "Presented by Emirates", { left: 120, top: 900, width: 840, fontSize: 36, textAlign: "center", fill: "#fcd34d" })
  ],
  fields: [
    { id: "score-update-headline", label: "Headline", type: "text", targetId: "score-update-headline" },
    { id: "score-update-fixture", label: "Fixture", type: "text", targetId: "score-update-fixture" },
    { id: "score-update-scoreline", label: "Scoreline", type: "text", targetId: "score-update-scoreline" },
    { id: "score-update-detail", label: "Detail Line", type: "text", targetId: "score-update-detail", helperText: "Optional" },
    { id: "score-update-hashtag", label: "Hashtags", type: "text", targetId: "score-update-hashtag" },
    { id: "score-update-sponsor", label: "Sponsor Line", type: "text", targetId: "score-update-sponsor", helperText: "Optional" },
    { id: "score-update-home-logo", label: "Home Badge", type: "image", targetId: "score-update-home-logo", mask: "circle" },
    { id: "score-update-away-logo", label: "Away Badge", type: "image", targetId: "score-update-away-logo", mask: "circle" }
  ]
});

const highlightsStoryTemplate = createTemplate({
  id: "template-highlights-story",
  name: "Highlights Story",
  category: "sports",
  subtype: "highlights",
  description: "Story promoting match highlights with CTA.",
  width: 1080,
  height: 1920,
  aspectRatio: "9:16",
  background: "#0f172a",
  objects: [
    makeRect("highlights-hero", { left: 0, top: 0, width: 1080, height: 1260, fill: "#0f172a", name: "Hero" }),
    makeTextbox("highlights-headline", "HIGHLIGHTS", { left: 120, top: 120, width: 840, fontSize: 120, textAlign: "left", fill: "#f8fafc" }),
    makeTextbox("highlights-fixture", "Arsenal v Leeds United", { left: 120, top: 260, width: 840, fontSize: 60, textAlign: "left", fill: "#e2e8f0" }),
    makeTextbox("highlights-scoreline", "5 - 0", { left: 120, top: 340, width: 840, fontSize: 96, textAlign: "left", fill: "#facc15" }),
    makeTextbox("highlights-cta", "Watch Now", { left: 120, top: 420, width: 840, fontSize: 48, textAlign: "left", fill: "#38bdf8" }),
    makeTextbox("highlights-hashtag", "#AFC #Highlights", { left: 120, top: 500, width: 840, fontSize: 44, textAlign: "left", fill: "#e2e8f0" }),
    makeTextbox("highlights-sponsor", "Presented by Emirates", { left: 120, top: 560, width: 840, fontSize: 38, textAlign: "left", fill: "#fcd34d" })
  ],
  fields: [
    { id: "highlights-headline", label: "Headline", type: "text", targetId: "highlights-headline" },
    { id: "highlights-fixture", label: "Fixture", type: "text", targetId: "highlights-fixture" },
    { id: "highlights-scoreline", label: "Scoreline", type: "text", targetId: "highlights-scoreline" },
    { id: "highlights-cta", label: "CTA Text", type: "text", targetId: "highlights-cta" },
    { id: "highlights-hashtag", label: "Hashtags", type: "text", targetId: "highlights-hashtag" },
    { id: "highlights-sponsor", label: "Sponsor Line", type: "text", targetId: "highlights-sponsor", helperText: "Optional" },
    { id: "highlights-hero", label: "Hero Image", type: "image", targetId: "highlights-hero", mask: "square" }
  ]
});

const assets: MockAsset[] = [
  {
    id: generateId(),
    name: "Club Crest",
    category: "football",
    tags: ["crest", "logo"],
    file_url: "/assets/club-crest.svg",
    created_at: now()
  },
  {
    id: generateId(),
    name: "Pitch Overlay",
    category: "football",
    tags: ["pitch", "grid"],
    file_url: "/assets/pitch-grid.svg",
    created_at: now()
  },
  {
    id: generateId(),
    name: "Sponsor Logo",
    category: "sponsor",
    tags: ["sponsor"],
    file_url: "/assets/sponsor-badge.svg",
    created_at: now()
  },
  {
    id: generateId(),
    name: "Gradient Banner",
    category: "general",
    tags: ["gradient"],
    file_url: "/assets/gradient-banner.svg",
    created_at: now()
  }
];

export const templates: MockTemplate[] = [
  lineupTemplate,
  lineup442Template,
  finalScoreTemplate,
  finalScoreHighlightTemplate,
  hypeStoryTemplate,
  matchPosterTemplate,
  sponsorCarouselTemplate,
  landscapeRecapTemplate,
  standingsTemplate,
  cutoutShowcaseTemplate,
  storySponsorTemplate,
  goalAlertStoryTemplate,
  matchCountdownStoryTemplate,
  matchCountdownFeedTemplate,
  signingStoryTemplate,
  scoreUpdateStoryTemplate,
  highlightsStoryTemplate
];

const standings: MockStanding[] = [
  {
    id: generateId(),
    team_name: "Arsenal",
    logo_url: "/assets/club-crest.svg",
    played: 28,
    wins: 20,
    draws: 5,
    losses: 3,
    goals_for: 67,
    goals_against: 24,
    points: 65,
    created_at: now()
  },
  {
    id: generateId(),
    team_name: "Manchester City",
    logo_url: "/assets/club-crest.svg",
    played: 28,
    wins: 19,
    draws: 6,
    losses: 3,
    goals_for: 62,
    goals_against: 28,
    points: 63,
    created_at: now()
  },
  {
    id: generateId(),
    team_name: "Liverpool",
    logo_url: "/assets/club-crest.svg",
    played: 28,
    wins: 18,
    draws: 8,
    losses: 2,
    goals_for: 64,
    goals_against: 25,
    points: 62,
    created_at: now()
  },
  {
    id: generateId(),
    team_name: "Aston Villa",
    logo_url: "/assets/club-crest.svg",
    played: 28,
    wins: 17,
    draws: 5,
    losses: 6,
    goals_for: 55,
    goals_against: 30,
    points: 56,
    created_at: now()
  },
  {
    id: generateId(),
    team_name: "Tottenham",
    logo_url: "/assets/club-crest.svg",
    played: 28,
    wins: 16,
    draws: 5,
    losses: 7,
    goals_for: 58,
    goals_against: 36,
    points: 53,
    created_at: now()
  },
  {
    id: generateId(),
    team_name: "Chelsea",
    logo_url: "/assets/club-crest.svg",
    played: 28,
    wins: 14,
    draws: 7,
    losses: 7,
    goals_for: 50,
    goals_against: 31,
    points: 49,
    created_at: now()
  }
];

const matches: MockMatch[] = [
  {
    id: generateId(),
    home_team: "Arsenal",
    away_team: "Chelsea",
    date: now(),
    score_home: 2,
    score_away: 1,
    events: [
      { minute: 22, type: "goal", player: "Saka" },
      { minute: 54, type: "goal", player: "Odegaard" },
      { minute: 78, type: "goal", player: "Sterling" }
    ],
    created_at: now()
  }
];

export function listAssets(category?: string | null) {
  if (!category || category === "all") return assets;
  return assets.filter((asset) => asset.category === category);
}

export function insertAsset(payload: Omit<MockAsset, "id" | "created_at">) {
  const record: MockAsset = { ...payload, id: generateId(), created_at: now() };
  assets.unshift(record);
  return record;
}

export function listTemplates() {
  return templates;
}

export function insertTemplate(payload: Omit<MockTemplate, "id" | "created_at"> & { id?: string }) {
  const record: MockTemplate = { ...payload, id: payload.id ?? generateId(), created_at: now() };
  templates.unshift(record);
  return record;
}

export function listStandings() {
  return standings;
}

export function insertStanding(payload: Omit<MockStanding, "id" | "created_at">) {
  const record: MockStanding = { ...payload, id: generateId(), created_at: now() };
  standings.push(record);
  return record;
}

export function listMatches() {
  return matches;
}

export function insertMatch(payload: Omit<MockMatch, "id" | "created_at">) {
  const record: MockMatch = { ...payload, id: generateId(), created_at: now() };
  matches.push(record);
  return record;
}
type CanvasSnapshot = ReturnType<import("fabric").Canvas["toJSON"]>;
