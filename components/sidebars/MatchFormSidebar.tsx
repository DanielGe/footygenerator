"use client";

import { FormEvent, useState } from "react";
import { observer } from "mobx-react-lite";
import { useCanvasStore } from "@/lib/stores/useCanvasStore";

export const MatchFormSidebar = observer(() => {
  const store = useCanvasStore();
  const [competition, setCompetition] = useState("Premier League");
  const [fixture, setFixture] = useState("Arsenal vs Chelsea");
  const [kickoff, setKickoff] = useState<string>(() => new Date().toISOString().slice(0, 16));
  const [message, setMessage] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await store.addMatchSummary({ competition, fixture, kickoff });
    setMessage("Match details synced to canvas");
    setTimeout(() => setMessage(null), 2400);
  };

  return (
    <section className="space-y-3 border-t border-slate-800 px-4 py-4">
      <h3 className="text-xs font-semibold uppercase tracking-[0.4em] text-slate-400">Match Data</h3>
      <form className="space-y-3 text-sm text-slate-200" onSubmit={handleSubmit}>
        <label className="flex flex-col gap-1">
          <span className="text-[11px] uppercase tracking-[0.3em] text-slate-500">Competition</span>
          <input
            type="text"
            value={competition}
            onChange={(event) => setCompetition(event.target.value)}
            className="rounded-md border border-slate-800 bg-slate-950 px-3 py-2 text-slate-200 placeholder:text-slate-500"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-[11px] uppercase tracking-[0.3em] text-slate-500">Fixture</span>
          <input
            type="text"
            value={fixture}
            onChange={(event) => setFixture(event.target.value)}
            className="rounded-md border border-slate-800 bg-slate-950 px-3 py-2 text-slate-200 placeholder:text-slate-500"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-[11px] uppercase tracking-[0.3em] text-slate-500">Kick-off</span>
          <input
            type="datetime-local"
            value={kickoff}
            onChange={(event) => setKickoff(event.target.value)}
            className="rounded-md border border-slate-800 bg-slate-950 px-3 py-2 text-slate-200"
          />
        </label>
        <button
          type="submit"
          className="w-full rounded-md bg-pitch-500 py-2 text-sm font-semibold text-white transition hover:bg-pitch-400"
        >
          Sync with Template
        </button>
        {message && <p className="text-center text-xs text-pitch-300">{message}</p>}
      </form>
    </section>
  );
});
