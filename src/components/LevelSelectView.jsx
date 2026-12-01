import React, { useState } from 'react';
import { LEVELS, WORLDS } from '../game/levels';

function formatTime(seconds) {
  if (typeof seconds !== 'number') return '——';
  const s = Math.floor(seconds);
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function LevelSelectView({ saveData, onSelectStage, onBackHome }) {
  const [worldFilter, setWorldFilter] = useState('all');
  const [selectedId, setSelectedId] = useState(
    Math.min(saveData.unlockedLevel || 1, LEVELS.length)
  );

  const totalStarsEarned = Object.values(saveData.levelStats).reduce(
    (sum, st) => sum + (st.stars || 0),
    0
  );
  const maxStars = LEVELS.length * 3;

  const filteredLevels =
    worldFilter === 'all' ? LEVELS : LEVELS.filter((l) => l.world === worldFilter);

  const selectedLevel = LEVELS.find((l) => l.id === selectedId) || LEVELS[0];
  const selectedStat = saveData.levelStats[selectedLevel.id];
  const isSelectedUnlocked = selectedLevel.id <= (saveData.unlockedLevel || 1);

  return (
    <div className="max-w-7xl mx-auto w-full px-margin md:px-margin-tablet lg:px-margin-desktop py-space-md">
      {/* Stage Header & World Selection Navigation Bar */}
      <section className="flex flex-col gap-space-md mb-space-lg">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-sm">
          <div>
            <div className="flex items-center gap-space-xs text-primary font-label-md text-label-md tracking-wider uppercase font-bold">
              <span className="material-symbols-outlined text-[18px]">travel_explore</span>
              <span>Campaign Progression</span>
            </div>
            <h1 className="font-headline-xl text-[36px] md:text-[48px] leading-none text-on-surface tracking-tight font-extrabold mt-1">
              SELECT STAGE
            </h1>
          </div>

          {/* Star & Hoops Tracker Pill */}
          <div className="flex items-center gap-space-md self-start md:self-auto bg-surface-container-high px-space-md py-space-xs rounded-full shadow-[inset_0_2px_0_0_rgba(255,255,255,0.7),0_4px_0_0_#cfdaf2]">
            <div className="flex items-center gap-space-xs">
              <div className="w-7 h-7 rounded-full bg-tertiary-fixed flex items-center justify-center text-on-tertiary-fixed shadow-[0_2px_0_0_#956e00]">
                <span className="material-symbols-outlined text-[18px] icon-filled">star</span>
              </div>
              <span className="font-label-lg text-label-lg text-on-surface font-bold">
                {totalStarsEarned} <span className="text-on-surface-variant font-label-sm">/ {maxStars} ★</span>
              </span>
            </div>
            <div className="w-px h-5 bg-outline-variant/60" />
            <div className="flex items-center gap-space-xs">
              <div className="w-7 h-7 rounded-full bg-primary-container flex items-center justify-center text-on-primary-container shadow-[0_2px_0_0_#930017]">
                <span className="material-symbols-outlined text-[16px]">donut_large</span>
              </div>
              <span className="font-label-lg text-label-lg text-on-surface font-bold">
                {saveData.totalRings} <span className="text-on-surface-variant font-label-sm">HOOPS</span>
              </span>
            </div>
          </div>
        </div>

        {/* World Filter Claymorphic Tabs */}
        <div className="flex items-center gap-space-sm overflow-x-auto pb-space-xs pt-1">
          <button
            type="button"
            onClick={() => setWorldFilter('all')}
            className={`flex items-center gap-space-xs px-space-md py-space-sm rounded-full font-label-md text-label-md tracking-wide transition-all shrink-0 cursor-pointer ${
              worldFilter === 'all'
                ? 'bg-primary text-on-primary shadow-[inset_0_2px_0_0_rgba(255,255,255,0.4),0_4px_0_0_#930017]'
                : 'bg-surface-container-low hover:bg-surface-container text-on-surface shadow-[inset_0_2px_0_0_rgba(255,255,255,0.8),0_4px_0_0_#cfdaf2]'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">public</span>
            <span>All Worlds</span>
            <span className="ml-1 px-1.5 py-0.5 rounded-full bg-black/15 font-label-sm text-[11px]">
              {LEVELS.length}
            </span>
          </button>

          {WORLDS.map((w) => {
            const active = worldFilter === w.id;
            return (
              <button
                key={w.id}
                type="button"
                onClick={() => setWorldFilter(w.id)}
                className={`flex items-center gap-space-xs px-space-md py-space-sm rounded-full font-label-md text-label-md tracking-wide transition-all shrink-0 cursor-pointer ${
                  active
                    ? 'bg-primary text-on-primary shadow-[inset_0_2px_0_0_rgba(255,255,255,0.4),0_4px_0_0_#930017]'
                    : 'bg-surface-container-low hover:bg-surface-container text-on-surface shadow-[inset_0_2px_0_0_rgba(255,255,255,0.8),0_4px_0_0_#cfdaf2]'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">{w.icon}</span>
                <span>{w.name}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Content: Stage Grid + Stage Briefing Drawer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
        {/* Stage Grid */}
        <div className="lg:col-span-8 flex flex-col gap-space-md">
          <div className="bg-surface-container-lowest p-space-md md:p-space-lg rounded-3xl shadow-[0_8px_24px_-4px_rgba(17,28,45,0.08),inset_0_2px_0_0_rgba(255,255,255,0.9)]">
            <div className="flex items-center justify-between mb-space-md">
              <div className="flex items-center gap-space-xs">
                <span className="w-3 h-3 rounded-full bg-primary animate-ping" />
                <span className="font-label-md text-label-md text-on-surface uppercase tracking-wider font-bold">
                  Stages 01 — 0{LEVELS.length}
                </span>
              </div>
              <span className="font-body-sm text-body-sm text-on-surface-variant">
                Select an unlocked stage to view briefing &amp; play
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-space-md">
              {filteredLevels.map((lvl) => {
                const unlocked = lvl.id <= (saveData.unlockedLevel || 1);
                const stat = saveData.levelStats[lvl.id];
                const completed = !!stat?.completed;
                const isSelected = selectedId === lvl.id;
                const isCurrent = unlocked && !completed;

                if (!unlocked) {
                  return (
                    <button
                      key={lvl.id}
                      type="button"
                      onClick={() => setSelectedId(lvl.id)}
                      className={`group relative flex flex-col items-center justify-center p-space-md rounded-2xl bg-surface-dim/40 text-on-surface-variant/60 shadow-[inset_0_2px_4px_rgba(0,0,0,0.06)] cursor-not-allowed select-none transition-all ${
                        isSelected ? 'ring-2 ring-outline' : ''
                      }`}
                    >
                      <span className="material-symbols-outlined text-[26px] text-outline mb-1">lock</span>
                      <span className="font-headline-md text-headline-md text-on-surface-variant/70 font-bold mb-0.5">
                        0{lvl.id}
                      </span>
                      <span className="font-label-sm text-[11px] text-on-surface-variant/70 line-clamp-1">
                        {lvl.name}
                      </span>
                      <div className="mt-2 px-2 py-0.5 bg-surface-container-high rounded-full font-label-sm text-[10px] text-outline">
                        Clear Stage 0{lvl.id - 1}
                      </div>
                    </button>
                  );
                }

                return (
                  <button
                    key={lvl.id}
                    type="button"
                    onClick={() => setSelectedId(lvl.id)}
                    className={`stage-tile group relative flex flex-col items-center p-space-md rounded-2xl transition-all transform cursor-pointer ${
                      isSelected
                        ? 'bg-primary-fixed text-on-primary-fixed scale-[1.03] shadow-[inset_0_2px_0_0_rgba(255,255,255,0.9),0_6px_0_0_#ba1a1a,0_12px_24px_rgba(187,0,32,0.2)]'
                        : 'bg-surface-container-low hover:bg-surface-container text-on-surface hover:-translate-y-1 shadow-[inset_0_2px_0_0_rgba(255,255,255,0.9),0_4px_0_0_#cfdaf2]'
                    }`}
                  >
                    {completed && (
                      <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-secondary text-on-secondary flex items-center justify-center shadow-[0_2px_0_0_#004d6a]">
                        <span className="material-symbols-outlined text-[14px]">check</span>
                      </div>
                    )}
                    {isCurrent && (
                      <div className="absolute -top-2.5 -right-2 px-2 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label-sm text-[10px] shadow-[0_2px_0_0_#930017] tracking-wider">
                        NEW
                      </div>
                    )}

                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center font-headline-sm text-headline-sm font-bold mb-1 ${
                        isSelected
                          ? 'bg-primary text-on-primary shadow-[0_2px_0_0_#930017]'
                          : 'bg-surface-container-lowest text-on-surface'
                      }`}
                    >
                      0{lvl.id}
                    </div>
                    <span className="font-label-md text-label-md font-bold line-clamp-1 mb-1">{lvl.name}</span>

                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3].map((n) => (
                        <span
                          key={n}
                          className={`material-symbols-outlined text-[15px] ${
                            (stat?.stars || 0) >= n ? 'text-tertiary-fixed-dim icon-filled' : 'text-surface-dim'
                          }`}
                        >
                          star
                        </span>
                      ))}
                    </div>

                    <div className="mt-2 px-2.5 py-0.5 bg-surface-container-high rounded-full font-label-sm text-[10px] text-on-surface-variant">
                      {completed ? `${stat.bestScore.toLocaleString()} pts` : lvl.difficulty}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Legend */}
            <div className="mt-space-lg pt-space-md flex flex-wrap items-center justify-between gap-space-sm bg-surface-container-low px-space-md py-space-sm rounded-2xl">
              <div className="flex items-center gap-space-md flex-wrap">
                <div className="flex items-center gap-1.5 font-body-sm text-body-sm text-on-surface">
                  <span className="w-4 h-4 rounded-full bg-secondary text-on-secondary flex items-center justify-center text-[10px]">
                    ✓
                  </span>
                  <span>Cleared</span>
                </div>
                <div className="flex items-center gap-1.5 font-body-sm text-body-sm text-on-surface">
                  <span className="w-3.5 h-3.5 rounded-full bg-primary-container" />
                  <span>Unlocked</span>
                </div>
                <div className="flex items-center gap-1.5 font-body-sm text-body-sm text-on-surface-variant">
                  <span className="material-symbols-outlined text-[14px]">lock</span>
                  <span>Locked</span>
                </div>
              </div>
              <button
                type="button"
                onClick={onBackHome}
                className="font-label-sm text-label-sm text-secondary hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">arrow_back</span>
                Back to Home
              </button>
            </div>
          </div>
        </div>

        {/* Stage Preview & Briefing Card */}
        <aside className="lg:col-span-4 flex flex-col gap-space-md">
          <div className="bg-surface-container-lowest rounded-3xl p-space-md md:p-space-lg shadow-[0_12px_32px_-4px_rgba(17,28,45,0.12),inset_0_2px_0_0_rgba(255,255,255,0.9)]">
            <div className="flex items-center justify-between mb-space-sm">
              <span className="font-label-md text-label-md text-primary tracking-wider uppercase flex items-center gap-1 font-bold">
                <span className="material-symbols-outlined text-[16px]">play_circle</span>
                Stage Briefing
              </span>
              <span className="px-space-sm py-0.5 rounded-full bg-surface-container-high font-label-sm text-label-sm text-on-surface font-bold">
                {selectedLevel.code}
              </span>
            </div>

            <h2 className="font-headline-lg text-[28px] leading-tight text-on-surface tracking-tight font-extrabold mb-space-sm">
              {selectedLevel.name}
            </h2>
            <p className="font-body-sm text-body-sm text-on-surface-variant mb-space-md">
              {selectedLevel.subtitle}
            </p>

            {/* Telemetry Chips */}
            <div className="grid grid-cols-2 gap-space-xs mb-space-md">
              <div className="bg-surface-container-low p-space-sm rounded-2xl flex flex-col">
                <span className="font-label-sm text-[11px] text-on-surface-variant uppercase">HOOPS TO POP</span>
                <div className="flex items-center gap-1 mt-0.5 text-tertiary">
                  <span className="material-symbols-outlined text-[18px]">donut_large</span>
                  <span className="font-headline-sm text-headline-sm font-bold">{selectedLevel.rings.length}</span>
                </div>
              </div>
              <div className="bg-surface-container-low p-space-sm rounded-2xl flex flex-col">
                <span className="font-label-sm text-[11px] text-on-surface-variant uppercase">BEST TIME</span>
                <div className="flex items-center gap-1 mt-0.5 text-on-surface">
                  <span className="material-symbols-outlined text-[18px] text-secondary">timer</span>
                  <span className="font-headline-sm text-headline-sm font-bold">
                    {formatTime(selectedStat?.bestTime)}
                  </span>
                </div>
              </div>
            </div>

            {/* Hazards Identified */}
            <div className="mb-space-md">
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider block mb-1.5">
                Active Stage Hazards
              </span>
              <div className="flex items-center gap-space-xs flex-wrap">
                {selectedLevel.hazardsList.map((hz) => (
                  <span
                    key={hz}
                    className="inline-flex items-center gap-1 px-space-sm py-1 rounded-full bg-error-container text-on-error-container font-label-sm text-[11px]"
                  >
                    <span className="material-symbols-outlined text-[14px]">warning</span>
                    {hz}
                  </span>
                ))}
              </div>
            </div>

            {/* Star Challenges */}
            <div className="mb-space-lg bg-surface-container-low p-space-sm rounded-2xl flex flex-col gap-2">
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                Star Challenges
              </span>
              <div className="flex items-center justify-between text-on-surface font-body-sm text-body-sm">
                <span>Collect all {selectedLevel.rings.length} hoops</span>
                <span className="font-label-sm text-[11px] text-primary font-bold">REQUIRED</span>
              </div>
              <div className="flex items-center justify-between text-on-surface font-body-sm text-body-sm">
                <span>Clear under {formatTime(selectedLevel.targetTime)}</span>
                <span className="font-label-sm text-[11px] text-on-surface-variant">BONUS ★</span>
              </div>
            </div>

            {/* Action Button */}
            {isSelectedUnlocked ? (
              <button
                type="button"
                onClick={() => onSelectStage(selectedLevel.id)}
                className="w-full py-space-md px-space-lg rounded-2xl bg-primary hover:bg-surface-tint text-on-primary font-headline-sm text-headline-sm font-bold tracking-wide shadow-[inset_0_2px_0_0_rgba(255,255,255,0.45),0_6px_0_0_#930017,0_12px_20px_rgba(187,0,32,0.3)] transition-all transform active:translate-y-1 active:shadow-[0_2px_0_0_#930017] flex items-center justify-center gap-space-sm group cursor-pointer"
              >
                <span>START STAGE</span>
                <span className="material-symbols-outlined text-[24px] group-hover:translate-x-1 transition-transform">
                  sports_volleyball
                </span>
              </button>
            ) : (
              <button
                type="button"
                disabled
                className="w-full py-space-md px-space-lg rounded-2xl bg-surface-dim text-on-surface-variant font-headline-sm text-headline-sm font-bold flex items-center justify-center gap-2 cursor-not-allowed"
              >
                <span className="material-symbols-outlined">lock</span>
                <span>STAGE LOCKED</span>
              </button>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
