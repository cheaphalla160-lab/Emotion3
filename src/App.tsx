import { useState } from 'react';
import { AppView, GroupId, LeaderboardEntry } from './types/game';
import { WarmupView } from './components/WarmupView';
import { SlingshotGame } from './components/SlingshotGame';
import { LeaderboardView } from './components/LeaderboardView';
import {
  clearLeaderboard,
  loadLeaderboard,
  saveLeaderboardEntry,
} from './utils/leaderboard';
import { audioEngine } from './utils/audioEngine';

export default function App() {
  const [view, setView] = useState<AppView>('warmup');
  const [selectedGroup, setSelectedGroup] = useState<GroupId>('group1');
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(() =>
    loadLeaderboard()
  );

  const handleStartGroup = (groupId: GroupId) => {
    audioEngine.unlock();
    setSelectedGroup(groupId);
    setView('game');
  };

  const handleSaveScore = (entry: Omit<LeaderboardEntry, 'id' | 'createdAt'>) => {
    const updated = saveLeaderboardEntry(entry);
    setLeaderboard(updated);
  };

  const handleClearLeaderboard = () => {
    const updated = clearLeaderboard();
    setLeaderboard(updated);
  };

  const handleSwitchView = (nextView: AppView) => {
    if (nextView !== 'game') {
      audioEngine.stopMusic();
    }
    setView(nextView);
  };

  return (
    <div className="min-h-screen bg-[#F6F9FC] text-slate-900 flex flex-col">
      {/* Three-Zone Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleSwitchView('warmup')}
            className="font-display text-xl font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            MoodBirds English
          </button>

          {/* Zone 2: Primary Nav Links */}
          <nav className="flex items-center gap-5 sm:gap-7 text-sm font-medium">
            <button
              type="button"
              onClick={() => handleSwitchView('warmup')}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                view === 'warmup'
                  ? 'text-sky-700 underline decoration-sky-600 decoration-2 underline-offset-8'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Listen &amp; Learn
            </button>
            <button
              type="button"
              onClick={() => handleSwitchView('game')}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                view === 'game'
                  ? 'text-sky-700 underline decoration-sky-600 decoration-2 underline-offset-8'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Slingshot Game
            </button>
            <button
              type="button"
              onClick={() => handleSwitchView('leaderboard')}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                view === 'leaderboard'
                  ? 'text-sky-700 underline decoration-sky-600 decoration-2 underline-offset-8'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Leaderboard ({leaderboard.length})
            </button>
          </nav>

          {/* Zone 3: Single Primary CTA */}
          <div className="hidden sm:flex items-center shrink-0">
            <button
              type="button"
              onClick={() => handleStartGroup(selectedGroup)}
              className="rounded-xl bg-sky-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-sky-700 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
            >
              Play Round
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {view === 'warmup' && <WarmupView onStartGroup={handleStartGroup} />}
        {view === 'game' && (
          <SlingshotGame
            initialGroupId={selectedGroup}
            onSaveScore={handleSaveScore}
            onGoToLeaderboard={() => handleSwitchView('leaderboard')}
          />
        )}
        {view === 'leaderboard' && (
          <LeaderboardView
            entries={leaderboard}
            onClear={handleClearLeaderboard}
            onPlayNow={() => handleStartGroup(selectedGroup)}
          />
        )}
      </main>
    </div>
  );
}
