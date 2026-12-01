import React from 'react';

function formatTime(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function PauseModal({ level, onResume, onRestart, onSettings, onHome }) {
  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center p-4 bg-inverse-surface/70 backdrop-blur-sm">
      <div className="relative w-full max-w-md bg-surface-container-lowest rounded-3xl shadow-[0_20px_32px_-8px_rgba(15,23,42,0.35),0_6px_0_0_#cfdaf2] p-6 md:p-8 flex flex-col items-center text-center">
        <div className="absolute -top-6 px-7 py-2 rounded-full bg-secondary text-on-secondary shadow-[0_4px_0_0_#004c69] flex items-center gap-2">
          <span className="material-symbols-outlined text-lg">pause_circle</span>
          <span className="font-headline-sm text-headline-sm uppercase tracking-wider font-bold">GAME PAUSED</span>
        </div>

        <p className="font-body-md text-body-md text-on-surface-variant mt-4">
          {level.code}: <strong className="text-on-surface">{level.name}</strong>
        </p>

        <div className="w-full mt-6 flex flex-col gap-3">
          <button
            type="button"
            onClick={onResume}
            className="w-full py-3.5 px-6 rounded-full bg-primary text-on-primary font-headline-sm text-headline-sm shadow-[0_5px_0_0_#930017,inset_0_2px_0_0_rgba(255,255,255,0.4)] flex items-center justify-center gap-2 active:translate-y-1 active:shadow-[0_1px_0_0_#930017] transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined icon-filled">play_arrow</span>
            <span>RESUME GAME</span>
          </button>

          <button
            type="button"
            onClick={onRestart}
            className="w-full py-3 px-6 rounded-full bg-surface-container text-on-surface font-label-lg text-label-lg shadow-[0_4px_0_0_#cfdaf2] hover:bg-surface-container-high flex items-center justify-center gap-2 active:translate-y-0.5 transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined">replay</span>
            <span>RESTART STAGE</span>
          </button>

          <div className="grid grid-cols-2 gap-2.5 w-full mt-1">
            <button
              type="button"
              onClick={onSettings}
              className="py-2.5 px-4 rounded-full bg-surface-container-low text-on-surface font-label-md text-label-md shadow-[0_3px_0_0_#cfdaf2] hover:bg-surface-container flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span className="material-symbols-outlined text-base">tune</span>
              <span>SETTINGS</span>
            </button>
            <button
              type="button"
              onClick={onHome}
              className="py-2.5 px-4 rounded-full bg-surface-container-low text-on-surface font-label-md text-label-md shadow-[0_3px_0_0_#cfdaf2] hover:bg-surface-container flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span className="material-symbols-outlined text-base">home</span>
              <span>HOME</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function VictoryModal({
  level,
  ringsCollected,
  totalRings,
  elapsed,
  score,
  stars,
  isNewRecord,
  hasNextLevel,
  onNextLevel,
  onReplay,
  onLevelSelect,
  onHome,
}) {
  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center p-4 bg-inverse-surface/65 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-lg bg-surface-container-lowest rounded-3xl shadow-[0_20px_32px_-8px_rgba(15,23,42,0.35),0_6px_0_0_#cfdaf2] p-6 md:p-7 flex flex-col items-center my-auto">
        {/* Top Accent Ribbon */}
        <div className="absolute -top-6 px-7 py-2 rounded-full bg-gradient-to-r from-tertiary-fixed-dim via-tertiary-fixed to-tertiary-fixed-dim shadow-[0_4px_0_0_#956e00] flex items-center gap-2">
          <span className="material-symbols-outlined text-tertiary font-bold text-xl icon-filled">stars</span>
          <span className="font-headline-sm text-headline-sm uppercase tracking-wider text-on-tertiary-fixed font-extrabold">
            STAGE CLEAR!
          </span>
          <span className="material-symbols-outlined text-tertiary font-bold text-xl icon-filled">stars</span>
        </div>

        {/* 3-Star Podium */}
        <div className="mt-4 flex items-center justify-center gap-4">
          {[
            { label: 'CLEAR', active: stars >= 1, rotate: '-rotate-6', size: 'w-14 h-14' },
            { label: 'ALL RINGS', active: stars >= 2, rotate: '-translate-y-2', size: 'w-16 h-16' },
            { label: 'SPEED RUN', active: stars >= 3, rotate: 'rotate-6', size: 'w-14 h-14' },
          ].map((s, idx) => (
            <div key={idx} className={`flex flex-col items-center transform ${s.rotate}`}>
              <div className={`${s.size} rounded-full bg-surface-container flex items-center justify-center shadow-md`}>
                <span
                  className={`material-symbols-outlined text-4xl ${
                    s.active ? 'text-tertiary-fixed-dim icon-filled' : 'text-surface-dim'
                  }`}
                >
                  star
                </span>
              </div>
              <span className="font-label-sm text-[11px] text-on-surface-variant mt-1">{s.label}</span>
            </div>
          ))}
        </div>

        {/* Bento Stats */}
        <div className="w-full mt-5 grid grid-cols-2 gap-3">
          <div className="bg-surface-container-low p-3.5 rounded-2xl flex flex-col justify-between shadow-sm">
            <div className="flex items-center justify-between text-on-surface-variant">
              <span className="font-label-sm text-label-sm uppercase">Golden Rings</span>
              <span className="material-symbols-outlined text-tertiary-container text-lg icon-filled">
                radio_button_checked
              </span>
            </div>
            <div className="mt-1">
              <div className="font-label-lg text-label-lg text-on-surface font-bold">
                {ringsCollected} / {totalRings}
              </div>
              <div className="inline-block mt-1 px-2 py-0.5 rounded-full bg-tertiary-fixed text-on-tertiary-fixed font-label-sm text-[10px]">
                100% PERFECT
              </div>
            </div>
          </div>

          <div className="bg-surface-container-low p-3.5 rounded-2xl flex flex-col justify-between shadow-sm">
            <div className="flex items-center justify-between text-on-surface-variant">
              <span className="font-label-sm text-label-sm uppercase">Time Elapsed</span>
              <span className="material-symbols-outlined text-secondary text-lg">timer</span>
            </div>
            <div className="mt-1">
              <div className="font-label-lg text-label-lg text-on-surface font-bold">{formatTime(elapsed)}</div>
              <div className="inline-block mt-1 px-2 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-sm text-[10px]">
                TARGET {formatTime(level.targetTime)}
              </div>
            </div>
          </div>

          <div className="col-span-2 bg-surface-container-high p-3.5 rounded-2xl flex items-center justify-between shadow-sm">
            <div className="flex flex-col">
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">Total Score</span>
              <span className="font-headline-sm text-headline-sm text-on-surface font-extrabold">
                {score.toLocaleString()} PTS
              </span>
            </div>
            {isNewRecord && (
              <div className="px-2.5 py-1 rounded-full bg-primary-container text-on-primary-container font-label-sm text-label-sm uppercase tracking-wide shadow-sm animate-pulse">
                NEW RECORD!
              </div>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="w-full mt-5 flex flex-col gap-2.5">
          {hasNextLevel ? (
            <button
              type="button"
              onClick={onNextLevel}
              className="w-full py-3.5 px-6 rounded-full bg-primary text-on-primary font-headline-sm text-headline-sm shadow-[0_5px_0_0_#930017,inset_0_2px_0_0_rgba(255,255,255,0.4)] flex items-center justify-center gap-2 active:translate-y-1 active:shadow-[0_1px_0_0_#930017] transition-all cursor-pointer"
            >
              <span>NEXT LEVEL</span>
              <span className="material-symbols-outlined font-bold">arrow_forward</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onLevelSelect}
              className="w-full py-3.5 px-6 rounded-full bg-primary text-on-primary font-headline-sm text-headline-sm shadow-[0_5px_0_0_#930017,inset_0_2px_0_0_rgba(255,255,255,0.4)] flex items-center justify-center gap-2 active:translate-y-1 transition-all cursor-pointer"
            >
              <span>ALL STAGES COMPLETE!</span>
              <span className="material-symbols-outlined font-bold">emoji_events</span>
            </button>
          )}

          <div className="grid grid-cols-2 gap-2.5 w-full">
            <button
              type="button"
              onClick={onReplay}
              className="py-2.5 px-4 rounded-full bg-surface-container text-on-surface font-label-md text-label-md shadow-[0_3px_0_0_#cfdaf2] hover:bg-surface-container-high transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span className="material-symbols-outlined text-base">replay</span>
              <span>REPLAY</span>
            </button>
            <button
              type="button"
              onClick={onHome}
              className="py-2.5 px-4 rounded-full bg-surface-container text-on-surface font-label-md text-label-md shadow-[0_3px_0_0_#cfdaf2] hover:bg-surface-container-high transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span className="material-symbols-outlined text-base">home</span>
              <span>HOME</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function GameOverModal({
  reason,
  ringsCollected,
  totalRings,
  onRetry,
  onLevelSelect,
  onHome,
}) {
  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center p-4 bg-inverse-surface/75 backdrop-blur-sm">
      <div className="relative w-full max-w-md bg-surface-container-lowest rounded-3xl shadow-[0_20px_32px_-8px_rgba(15,23,42,0.4),0_6px_0_0_#cfdaf2] p-6 md:p-8 flex flex-col items-center text-center">
        <div className="relative -mt-14 mb-2 flex items-center justify-center">
          <div className="w-20 h-20 rounded-full bg-primary-fixed flex items-center justify-center shadow-xl">
            <div className="w-16 h-16 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center shadow-inner">
              <span className="material-symbols-outlined text-4xl">heart_broken</span>
            </div>
          </div>
        </div>

        <div className="px-5 py-1.5 rounded-full bg-error-container text-on-error-container font-headline-sm text-headline-sm uppercase tracking-wide shadow-sm font-bold">
          STAGE FAILED
        </div>

        <p className="font-body-md text-body-md text-on-surface-variant mt-3 max-w-xs">
          {reason || 'Your red ball popped! Keep your momentum and try again.'}
        </p>

        <div className="w-full mt-4 bg-surface-container p-3 rounded-2xl flex items-center justify-between text-on-surface-variant font-label-md text-label-md">
          <span>RINGS REACHED:</span>
          <span className="text-on-surface font-bold">
            {ringsCollected} / {totalRings}
          </span>
        </div>

        <div className="w-full mt-5 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onRetry}
            className="w-full py-3.5 px-6 rounded-full bg-primary text-on-primary font-headline-sm text-headline-sm shadow-[0_5px_0_0_#930017,inset_0_2px_0_0_rgba(255,255,255,0.4)] flex items-center justify-center gap-2 active:translate-y-1 transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined">restart_alt</span>
            <span>RETRY STAGE</span>
          </button>

          <div className="grid grid-cols-2 gap-2.5 w-full">
            <button
              type="button"
              onClick={onLevelSelect}
              className="py-2.5 px-4 rounded-full bg-surface-container text-on-surface font-label-md text-label-md shadow-[0_3px_0_0_#cfdaf2] hover:bg-surface-container-high flex items-center justify-center gap-1 cursor-pointer"
            >
              <span className="material-symbols-outlined text-base">grid_view</span>
              <span>STAGES</span>
            </button>
            <button
              type="button"
              onClick={onHome}
              className="py-2.5 px-4 rounded-full bg-surface-container text-on-surface font-label-md text-label-md shadow-[0_3px_0_0_#cfdaf2] hover:bg-surface-container-high flex items-center justify-center gap-1 cursor-pointer"
            >
              <span className="material-symbols-outlined text-base">home</span>
              <span>HOME</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function InfoModal({ title, icon, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-inverse-surface/65 backdrop-blur-sm">
      <div className="relative w-full max-w-lg bg-surface-container-lowest rounded-3xl shadow-[0_20px_32px_-8px_rgba(15,23,42,0.35),0_6px_0_0_#cfdaf2] p-6 md:p-8">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-full bg-secondary-fixed text-on-secondary-fixed flex items-center justify-center">
              <span className="material-symbols-outlined icon-filled">{icon}</span>
            </div>
            <h2 className="font-headline-md text-headline-md text-on-surface font-bold">{title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-surface-container hover:bg-surface-container-high flex items-center justify-center text-on-surface cursor-pointer"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
