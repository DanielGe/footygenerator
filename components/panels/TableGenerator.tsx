"use client";

import { useQuery } from "@tanstack/react-query";
import { observer } from "mobx-react-lite";
import { useCanvasStore } from "@/lib/stores/useCanvasStore";

type Standing = {
  id: string;
  team_name: string;
  logo_url?: string | null;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  goals_for: number;
  goals_against: number;
  points: number;
};

async function fetchStandings() {
  const response = await fetch("/api/standings", { cache: "no-store" });
  if (!response.ok) {
    throw new Error("Failed to load standings");
  }
  const payload = (await response.json()) as { standings: Standing[] };
  return payload.standings;
}

export const TableGenerator = observer(() => {
  const store = useCanvasStore();
  const { data, isLoading, isError, refetch } = useQuery({ queryKey: ["standings"], queryFn: fetchStandings, staleTime: 60_000 });

  return (
    <section className="border-b border-slate-800 px-4 py-4">
      <header className="mb-3 flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-[0.4em] text-slate-400">League Table</h3>
        <button type="button" className="text-xs text-pitch-300 hover:text-pitch-200" onClick={() => refetch()}>
          Refresh
        </button>
      </header>
      {isLoading && <p className="text-xs text-slate-500">Fetching standings…</p>}
      {isError && <p className="text-xs text-red-300">Standings unavailable. Configure Supabase or rely on the sample data.</p>}
      <div className="overflow-hidden rounded-xl border border-slate-800">
        <table className="w-full text-left text-xs text-slate-300">
          <thead className="bg-slate-900/80 text-[11px] uppercase tracking-[0.3em] text-slate-500">
            <tr>
              <th className="px-3 py-2">Pos</th>
              <th className="px-3 py-2">Club</th>
              <th className="px-3 py-2">Pts</th>
              <th className="px-3 py-2">GD</th>
            </tr>
          </thead>
          <tbody>
            {(data ?? []).slice(0, 8).map((row, index) => (
              <tr key={row.id} className="border-t border-slate-800/80">
                <td className="px-3 py-2">{index + 1}</td>
                <td className="px-3 py-2 text-slate-100">{row.team_name}</td>
                <td className="px-3 py-2">{row.points}</td>
                <td className="px-3 py-2">{row.goals_for - row.goals_against}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button
        type="button"
        onClick={() => store.addStandingsTable(data ?? [])}
        disabled={!data?.length}
        className="mt-3 w-full rounded-md bg-pitch-500 py-2 text-sm font-semibold text-white transition hover:bg-pitch-400 disabled:cursor-not-allowed disabled:bg-slate-800"
      >
        Add Table to Canvas
      </button>
    </section>
  );
});
