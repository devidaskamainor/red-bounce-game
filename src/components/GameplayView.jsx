import React, { useEffect, useRef, useState, useCallback } from 'react';
import { createGameState, stepGame } from '../game/engine';
import { renderGame } from '../game/renderer';
import { LEVELS } from '../game/levels';
import { GameOverModal, PauseModal, VictoryModal } from './Modals';

function formatTime(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function GameplayView({
  levelId,
  settings,
  saveData,
  onLevelComplete,
  onNextLevel,
  onOpenLevelSelect,
  onOpenSettings,
  onBackHome,
}) {
  const level = LEVELS.find((l) => l.id === levelId) || LEVELS[0];
  const canvasRef = useRef(null);
  const stateRef = useRef(null);
  const inputRef = useRef({
    left: false,
    right: false,
    jumpHeld: false,
    jumpPressed: false,
  });

  const [hud, setHud] = useState({
    lives: 3,
    rings: 0,
    totalRings: level.rings.length,
    score: 0,
    elapsed: 0,
    status: 'PLAYING',
    reason: '',
    isNewRecord: false,
  });

  const initLevel = useCallback(() => {
    const fresh = createGameState(level);
    stateRef.current = fresh;
    inputRef.current = { left: false, right: false, jumpHeld: false, jumpPressed: false };
    setHud({
      lives: fresh.lives,
      rings: 0,
      totalRings: level.rings.length,
      score: 0,
      elapsed: 0,
      status: 'PLAYING',
      reason: '',
      isNewRecord: false,
    });
  }, [level]);

  // Reset game state when level changes
  useEffect(() => {
    initLevel();
  }, [initLevel]);

  const togglePause = useCallback(() => {
    const st = stateRef.current;
    if (!st) return;
    if (st.status === 'PLAYING') {
      st.status = 'PAUSED';
      setHud((h) => ({ ...h, status: 'PAUSED' }));
    } else if (st.status === 'PAUSED') {
      st.status = 'PLAYING';
      setHud((h) => ({ ...h, status: 'PLAYING' }));
    }
  }, []);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'Space', ' '].includes(e.key)) {
        e.preventDefault();
      }
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        inputRef.current.left = true;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        inputRef.current.right = true;
      } else if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        if (!inputRef.current.jumpHeld) {
          inputRef.current.jumpPressed = true;
        }
        inputRef.current.jumpHeld = true;
      } else if (e.key === 'Escape') {
        togglePause();
      }
    };

    const handleKeyUp = (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        inputRef.current.left = false;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        inputRef.current.right = false;
      } else if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        inputRef.current.jumpHeld = false;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [togglePause]);

  // Main requestAnimationFrame loop
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let hudSyncAccum = 0;

    const loop = (now) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      const canvas = canvasRef.current;
      const st = stateRef.current;
      if (canvas && st) {
        const rect = canvas.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const targetW = Math.max(320, Math.floor(rect.width * dpr));
        const targetH = Math.max(240, Math.floor(rect.height * dpr));

        if (canvas.width !== targetW || canvas.height !== targetH) {
          canvas.width = targetW;
          canvas.height = targetH;
        }

        const scaleY = rect.height / level.height;
        const logicalViewW = rect.width / scaleY;

        stepGame(st, level, inputRef.current, dt, logicalViewW, {
          onRingCollect: (ringsCount) => {
            setHud((h) => ({ ...h, rings: ringsCount, score: st.score }));
          },
          onStatusChange: (newStatus) => {
            if (newStatus === 'LEVEL_COMPLETE') {
              const stars =
                1 +
                (st.ringsCollected.size >= level.rings.length ? 1 : 0) +
                (st.elapsed <= level.targetTime ? 1 : 0);
              const isNew = st.score > (saveData.highScore || 0);
              onLevelComplete(level.id, {
                score: st.score,
                elapsed: st.elapsed,
                rings: st.ringsCollected.size,
                stars,
              });
              setHud({
                lives: st.lives,
                rings: st.ringsCollected.size,
                totalRings: level.rings.length,
                score: st.score,
                elapsed: st.elapsed,
                status: 'LEVEL_COMPLETE',
                reason: '',
                isNewRecord: isNew,
              });
            } else if (newStatus === 'GAME_OVER') {
              setHud((h) => ({
                ...h,
                lives: 0,
                status: 'GAME_OVER',
                reason: st.lastHazardReason,
              }));
            }
          },
        });

        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.save();
          ctx.scale(dpr, dpr);
          renderGame(ctx, st, level, rect.width, rect.height, settings.visualFilter);
          ctx.restore();
        }

        hudSyncAccum += dt;
        if (hudSyncAccum >= 0.12 && st.status === 'PLAYING') {
          hudSyncAccum = 0;
          setHud((h) => ({
            ...h,
            lives: st.lives,
            rings: st.ringsCollected.size,
            score: st.score,
            elapsed: st.elapsed,
          }));
        }
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [level, settings.visualFilter, onLevelComplete, saveData.highScore]);

  // Touch / Pointer handlers for mobile & on-screen controls
  const setMoveLeft = (active) => {
    inputRef.current.left = active;
  };
  const setMoveRight = (active) => {
    inputRef.current.right = active;
  };
  const triggerJump = (active) => {
    if (active && !inputRef.current.jumpHeld) {
      inputRef.current.jumpPressed = true;
    }
    inputRef.current.jumpHeld = active;
  };

  const starsEarned =
    1 +
    (hud.rings >= level.rings.length ? 1 : 0) +
    (hud.elapsed <= level.targetTime ? 1 : 0);

  return (
    <div className="w-full max-w-7xl mx-auto px-margin md:px-margin-tablet lg:px-margin-desktop py-space-md">
      {/* Top Level Info Bar */}
      <div className="flex flex-wrap items-center justify-between gap-space-sm mb-space-md bg-surface-container-high p-space-sm md:p-space-md rounded-2xl shadow-[inset_0_2px_0_0_rgba(255,255,255,0.6),0_4px_12px_rgba(17,28,45,0.06)]">
        <div className="flex items-center gap-space-sm">
          <span className="px-space-sm py-1 bg-primary text-on-primary font-label-md text-label-md rounded-full shadow-[0_3px_0_0_#930017] font-bold">
            {level.code}
          </span>
          <div className="flex flex-col">
            <span className="font-headline-sm text-headline-sm text-on-surface leading-none font-bold">
              {level.name}
            </span>
            <span className="font-label-sm text-label-sm text-secondary flex items-center gap-1 mt-0.5">
              <span className="material-symbols-outlined text-[14px]">landscape</span>
              {level.subtitle}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-space-sm">
          <div className="flex items-center gap-1 bg-surface-container-lowest px-space-sm py-1 rounded-full shadow-[inset_0_1px_2px_rgba(0,0,0,0.08)]">
            <span className="material-symbols-outlined text-[16px] text-tertiary">stars</span>
            <span className="font-label-sm text-label-sm text-on-surface">
              Target Hoops: <span className="text-tertiary font-bold">{level.rings.length}</span>
            </span>
          </div>
          <button
            type="button"
            onClick={initLevel}
            className="flex items-center gap-1 px-space-sm py-1 bg-surface-container-lowest hover:bg-surface-container text-on-surface font-label-sm text-label-sm rounded-full transition-transform active:translate-y-0.5 shadow-[0_2px_0_0_rgba(0,0,0,0.15)] cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px] text-primary">replay</span>
            <span>RETRY</span>
          </button>
        </div>
      </div>

      {/* Main Game Canvas Container with Tactile Claymorphic Frame */}
      <div className="relative w-full rounded-3xl overflow-hidden bg-surface-container-highest shadow-[0_12px_32px_-6px_rgba(17,28,45,0.25),inset_0_2px_0_0_rgba(255,255,255,0.6)]">
        {/* Top Tactical In-Game HUD */}
        <div className="relative md:absolute top-0 left-0 right-0 z-30 p-space-sm md:p-space-md flex flex-wrap items-center justify-between gap-space-xs bg-surface-container-lowest/90 md:bg-gradient-to-b md:from-surface-container-lowest/90 md:via-surface-container-lowest/60 md:to-transparent backdrop-blur-sm pointer-events-none">
          {/* Lives */}
          <div className="flex items-center gap-1.5 bg-inverse-surface/90 px-space-sm md:px-space-md py-1.5 rounded-full shadow-[0_4px_0_0_#111c2d] pointer-events-auto">
            <span className="font-label-sm text-label-sm text-inverse-on-surface mr-1">LIVES</span>
            <div className="flex items-center gap-1">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className={`w-5 h-5 rounded-full transition-all ${
                    i < hud.lives
                      ? 'bg-gradient-to-br from-primary-container via-primary to-on-primary-fixed-variant shadow-[0_2px_4px_rgba(0,0,0,0.3)]'
                      : 'bg-surface-dim/30'
                  }`}
                />
              ))}
            </div>
            <span className="font-label-md text-label-md text-on-primary-container ml-1">x{hud.lives}</span>
          </div>

          {/* Hoops & Score */}
          <div className="flex items-center gap-space-xs md:gap-space-sm pointer-events-auto">
            <div className="flex items-center gap-2 bg-surface-container-lowest/95 px-space-sm md:px-space-md py-1.5 rounded-full shadow-[0_4px_0_0_rgba(118,87,0,0.25)]">
              <div className="w-6 h-6 rounded-full border-[3px] border-tertiary-fixed-dim bg-tertiary-fixed flex items-center justify-center">
                <div className="w-2 h-2 rounded-full bg-white/80" />
              </div>
              <div className="flex flex-col leading-none">
                <span className="font-label-sm text-[10px] text-tertiary-container uppercase tracking-wider">HOOPS</span>
                <span className="font-label-md text-label-md text-tertiary font-bold">
                  <span className="text-tertiary-container text-[15px]">{hud.rings}</span> / {hud.totalRings}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 bg-inverse-surface/90 px-space-sm md:px-space-md py-1.5 rounded-full shadow-[0_4px_0_0_#111c2d]">
              <span className="material-symbols-outlined text-tertiary-fixed-dim text-[16px]">military_tech</span>
              <div className="flex flex-col leading-none">
                <span className="font-label-sm text-[10px] text-inverse-on-surface/70 uppercase">SCORE</span>
                <span className="font-label-md text-label-md text-inverse-on-surface font-bold">
                  {hud.score.toLocaleString()}
                </span>
              </div>
            </div>

            <div className="hidden sm:flex items-center gap-1.5 bg-surface-container-lowest/95 px-space-sm py-1.5 rounded-full shadow-[0_2px_0_0_rgba(0,0,0,0.08)]">
              <span className="material-symbols-outlined text-on-surface-variant text-[16px]">timer</span>
              <span className="font-label-md text-label-md text-on-surface font-bold">{formatTime(hud.elapsed)}</span>
            </div>
          </div>

          {/* Pause Button */}
          <div className="flex items-center gap-1 pointer-events-auto">
            <button
              type="button"
              onClick={togglePause}
              aria-label="Pause Game"
              className="w-9 h-9 rounded-full bg-secondary text-on-secondary flex items-center justify-center hover:bg-secondary-container hover:text-on-secondary-container transition-all active:translate-y-1 shadow-[0_3px_0_0_#004c69,inset_0_2px_0_0_rgba(255,255,255,0.4)] cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">
                {hud.status === 'PAUSED' ? 'play_arrow' : 'pause'}
              </span>
            </button>
          </div>
        </div>

        {/* 2D Canvas Viewport */}
        <div className="relative w-full h-[380px] sm:h-[460px] md:h-[540px] select-none overflow-hidden touch-none">
          <canvas ref={canvasRef} className="w-full h-full block touch-none" />

          {settings.visualFilter === 'crt' && (
            <div className="absolute inset-0 pointer-events-none crt-scanlines opacity-65" />
          )}

          {/* Modals */}
          {hud.status === 'PAUSED' && (
            <PauseModal
              level={level}
              onResume={togglePause}
              onRestart={initLevel}
              onSettings={onOpenSettings}
              onHome={onBackHome}
            />
          )}

          {hud.status === 'GAME_OVER' && (
            <GameOverModal
              reason={hud.reason}
              ringsCollected={hud.rings}
              totalRings={hud.totalRings}
              onRetry={initLevel}
              onLevelSelect={onOpenLevelSelect}
              onHome={onBackHome}
            />
          )}

          {hud.status === 'LEVEL_COMPLETE' && (
            <VictoryModal
              level={level}
              ringsCollected={hud.rings}
              totalRings={hud.totalRings}
              elapsed={hud.elapsed}
              score={hud.score}
              stars={starsEarned}
              isNewRecord={hud.isNewRecord}
              hasNextLevel={level.id < LEVELS.length}
              onNextLevel={() => onNextLevel(level.id + 1)}
              onReplay={initLevel}
              onLevelSelect={onOpenLevelSelect}
              onHome={onBackHome}
            />
          )}
        </div>

        {/* Tactical Nokia Tribute & Modern Arcade Touch Controls Dock */}
        <div className="w-full bg-inverse-surface p-space-sm md:p-space-md flex items-center justify-between gap-space-sm shadow-[inset_0_2px_0_0_rgba(255,255,255,0.1)] select-none touch-none">
          {/* Left/Right Rocker Pad */}
          <div className="flex items-center gap-space-sm">
            <div className="flex items-center gap-2 bg-[#111c2d] p-1.5 rounded-full shadow-[inset_0_2px_4px_rgba(0,0,0,0.6)]">
              <button
                type="button"
                aria-label="Move Left"
                onPointerDown={(e) => {
                  e.preventDefault();
                  setMoveLeft(true);
                }}
                onPointerUp={() => setMoveLeft(false)}
                onPointerLeave={() => setMoveLeft(false)}
                onPointerCancel={() => setMoveLeft(false)}
                className="w-14 h-12 sm:w-12 sm:h-12 rounded-full bg-surface-variant text-on-surface-variant flex items-center justify-center hover:bg-surface-container-high active:translate-y-1 shadow-[0_4px_0_0_#926e6c,inset_0_1px_0_0_rgba(255,255,255,0.5)] touch-none cursor-pointer"
              >
                <span className="material-symbols-outlined text-[24px]">arrow_back</span>
              </button>
              <div className="w-3 h-3 rounded-full bg-[#263143] border border-outline/30" />
              <button
                type="button"
                aria-label="Move Right"
                onPointerDown={(e) => {
                  e.preventDefault();
                  setMoveRight(true);
                }}
                onPointerUp={() => setMoveRight(false)}
                onPointerLeave={() => setMoveRight(false)}
                onPointerCancel={() => setMoveRight(false)}
                className="w-14 h-12 sm:w-12 sm:h-12 rounded-full bg-surface-variant text-on-surface-variant flex items-center justify-center hover:bg-surface-container-high active:translate-y-1 shadow-[0_4px_0_0_#926e6c,inset_0_1px_0_0_rgba(255,255,255,0.5)] touch-none cursor-pointer"
              >
                <span className="material-symbols-outlined text-[24px]">arrow_forward</span>
              </button>
            </div>
            <span className="hidden lg:inline-block font-label-sm text-label-sm text-surface-dim uppercase tracking-wider">
              [← / → or A / D]
            </span>
          </div>

          {/* Center Nokia Tribute Badge */}
          <div className="hidden sm:flex items-center gap-3 bg-[#111c2d] px-space-md py-2 rounded-2xl shadow-[inset_0_2px_4px_rgba(0,0,0,0.5)]">
            <div className="flex flex-col items-center">
              <span className="font-label-sm text-[10px] text-surface-dim tracking-widest uppercase">CLASSIC KEY</span>
              <div className="flex items-center gap-1.5 mt-0.5">
                <div className="w-8 h-8 rounded-lg bg-surface-container-highest text-on-surface flex items-center justify-center font-label-md font-bold shadow-[0_3px_0_0_#926e6c]">
                  4
                </div>
                <div className="w-10 h-10 rounded-xl bg-primary text-on-primary flex flex-col items-center justify-center font-label-md font-bold shadow-[0_3px_0_0_#930017] ring-2 ring-primary-container">
                  <span>5</span>
                  <span className="text-[8px] leading-none uppercase text-primary-fixed-dim">JUMP</span>
                </div>
                <div className="w-8 h-8 rounded-lg bg-surface-container-highest text-on-surface flex items-center justify-center font-label-md font-bold shadow-[0_3px_0_0_#926e6c]">
                  6
                </div>
              </div>
            </div>
          </div>

          {/* Right Jump Button */}
          <div className="flex items-center gap-space-sm">
            <span className="hidden lg:inline-block font-label-sm text-label-sm text-surface-dim uppercase tracking-wider">
              [SPACE / ↑]
            </span>
            <button
              type="button"
              onPointerDown={(e) => {
                e.preventDefault();
                triggerJump(true);
              }}
              onPointerUp={() => triggerJump(false)}
              onPointerLeave={() => triggerJump(false)}
              onPointerCancel={() => triggerJump(false)}
              className="px-6 md:px-space-xl py-3 rounded-full bg-primary-container text-on-primary-container font-headline-sm text-headline-sm font-bold flex items-center gap-2 transition-transform active:translate-y-1 shadow-[0_5px_0_0_#930017,inset_0_2px_0_0_rgba(255,255,255,0.45)] touch-none cursor-pointer"
            >
              <span className="material-symbols-outlined text-[24px]">sports_volleyball</span>
              <span>BOUNCE</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
