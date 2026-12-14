import React, { useState } from 'react';
import { Trophy, Medal, Trash2, Play } from 'lucide-react';
import { GroupId, LeaderboardEntry } from '../types/game';

interface LeaderboardViewProps {
  entries: LeaderboardEntry[];
  onClear: () => void;
  onPlayNow: () => void;
}

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({
  entries,
  onClear,
  onPlayNow,
}) => {
  const [filterGroup, setFilterGroup] = useState<'all' | GroupId>('all');
  const [confirmClear, setConfirmClear] = useState(false);

  const filtered =
    filterGroup === 'all'
      ? entries
      : entries.filter((item) => item.groupId === filterGroup);

  const topThree = filtered.slice(0, 3);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-sky-700">
            Classroom Scores · 分数排行榜
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-slate-900">
            MoodBirds Class Leaderboard
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Scores are saved on this classroom device after every 1-minute slingshot round.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {entries.length > 0 && !confirmClear && (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-red-600 whitespace-nowrap cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
              Clear Scores
            </button>
          )}
          {confirmClear && (
            <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-1.5">
              <span className="text-xs font-medium text-red-800">Reset all scores?</span>
              <button
                type="button"
                onClick={() => {
                  onClear();
                  setConfirmClear(false);
                }}
                className="rounded-lg bg-red-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-red-700 cursor-pointer"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="rounded-lg bg-white px-2.5 py-1 text-xs font-medium text-slate-700 border border-slate-200 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onPlayNow}
            className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-sky-700 whitespace-nowrap cursor-pointer"
          >
            <Play className="h-4 w-4" />
            Play a Round
          </button>
        </div>
      </div>

      {/* Group Filter Tabs */}
      <div className="mt-6 inline-flex flex-wrap items-center gap-1 rounded-xl bg-slate-200/70 p-1">
        {(
          [
            { id: 'all', label: 'All Rounds' },
            { id: 'group1', label: 'Group 1 (Scared & Angry)' },
            { id: 'group2', label: 'Group 2 (Angry & Happy)' },
            { id: 'group3', label: 'All Three' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilterGroup(tab.id)}
            className={`rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
              filterGroup === tab.id
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-amber-50 text-amber-600">
            <Trophy className="h-7 w-7" />
          </div>
          <h2 className="mt-4 font-display text-xl font-bold text-slate-900">
            No Scores Recorded Yet
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-slate-600">
            Play a 1-minute slingshot round and enter a student or team name at the end to claim the #1 spot.
          </p>
          <button
            type="button"
            onClick={onPlayNow}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sky-700 cursor-pointer"
          >
            <Play className="h-4 w-4" />
            Start First Round
          </button>
        </div>
      ) : (
        <>
          {/* Top 3 Highlight Cards */}
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            {topThree.map((entry, idx) => {
              const rankColors = [
                'border-amber-300 bg-amber-50/60',
                'border-slate-300 bg-slate-50/70',
                'border-orange-200 bg-orange-50/50',
              ];
              const medalColors = ['text-amber-600', 'text-slate-500', 'text-orange-600'];
              return (
                <div
                  key={entry.id}
                  className={`rounded-2xl border p-5 ${rankColors[idx] || 'border-slate-200 bg-white'}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-800">
                      <Medal className={`h-4 w-4 ${medalColors[idx]}`} />
                      #{idx + 1} Place
                    </span>
                    <span className="text-xs font-medium text-slate-500">
                      {entry.groupLabel}
                    </span>
                  </div>
                  <div className="mt-3 font-display text-xl font-bold text-slate-900 truncate">
                    {entry.studentName}
                  </div>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="font-display text-3xl font-extrabold text-slate-900 tabular-nums">
                      {entry.score}
                    </span>
                    <span className="text-xs font-medium text-slate-500">pts</span>
                  </div>
                  <div className="mt-3 text-xs text-slate-600 tabular-nums">
                    {entry.hits} hits · {entry.readAloudCount} read aloud · {entry.accuracy}% accuracy
                  </div>
                </div>
              );
            })}
          </div>

          {/* Full Score Table */}
          <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-500">
                    <th className="px-5 py-3.5">Rank</th>
                    <th className="px-5 py-3.5">Student / Team</th>
                    <th className="px-5 py-3.5">Group</th>
                    <th className="px-5 py-3.5 text-right">Hits</th>
                    <th className="px-5 py-3.5 text-right">Read Aloud</th>
                    <th className="px-5 py-3.5 text-right">Accuracy</th>
                    <th className="px-5 py-3.5 text-right">Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((entry, idx) => (
                    <tr key={entry.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5 font-semibold text-slate-700 tabular-nums">
                        #{idx + 1}
                      </td>
                      <td className="px-5 py-3.5 font-semibold text-slate-900">
                        {entry.studentName}
                      </td>
                      <td className="px-5 py-3.5 text-slate-600">{entry.groupLabel}</td>
                      <td className="px-5 py-3.5 text-right text-slate-700 tabular-nums">
                        {entry.hits}
                      </td>
                      <td className="px-5 py-3.5 text-right text-slate-700 tabular-nums">
                        {entry.readAloudCount}
                      </td>
                      <td className="px-5 py-3.5 text-right text-slate-700 tabular-nums">
                        {entry.accuracy}%
                      </td>
                      <td className="px-5 py-3.5 text-right font-display text-base font-bold text-slate-900 tabular-nums">
                        {entry.score}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
