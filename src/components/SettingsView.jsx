import React from 'react';
import { arcadeAudio } from '../utils/audio';

export function SettingsView({ settings, onUpdateSettings, onResetDefaults, onResetProgress }) {
  const activeLeds = Math.round((settings.masterVolume / 100) * 10);

  const handleTestSfx = (kind) => {
    if (kind === 'jump') arcadeAudio.playJump();
    if (kind === 'ring') arcadeAudio.playRing();
    if (kind === 'pop') arcadeAudio.playPop();
  };

  return (
    <div className="relative w-full max-w-7xl mx-auto px-margin md:px-margin-tablet lg:px-margin-desktop py-space-lg pb-space-xl">
      {/* Header Banner */}
      <div className="relative overflow-hidden bg-surface-container-low rounded-3xl p-space-lg md:p-space-xl shadow-[0_12px_28px_-6px_rgba(15,23,42,0.08)] mb-space-xl">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-space-md">
          <div>
            <div className="flex items-center gap-space-xs mb-space-xs">
              <span className="px-space-sm py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-sm text-label-sm uppercase tracking-wider">
                Configuration Deck
              </span>
              <span className="font-label-sm text-label-sm text-on-surface-variant flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-tertiary-container animate-pulse" />
                FIRMWARE v3.4.1-NOK
              </span>
            </div>
            <h1 className="font-headline-lg text-[32px] md:text-[36px] text-on-surface tracking-tight font-extrabold">
              Audio &amp; Arcade Calibration
            </h1>
            <p className="font-body-md text-body-md text-on-surface-variant mt-1 max-w-2xl">
              Fine-tune sensory playback, sound effects, and display optics. All preferences save automatically.
            </p>
          </div>

          <div className="flex items-center gap-space-md bg-surface-container-lowest p-space-md rounded-2xl shadow-[0_4px_0_0_#d8e3fb]">
            <div className="w-12 h-12 rounded-full bg-primary-container flex items-center justify-center text-on-primary shadow-[inset_0_2px_0_0_rgba(255,255,255,0.4)]">
              <span className="material-symbols-outlined text-[26px]">tune</span>
            </div>
            <div>
              <div className="font-label-sm text-label-sm text-on-surface-variant uppercase">Current Filter</div>
              <div className="font-label-lg text-label-lg text-on-surface font-bold uppercase">
                {settings.visualFilter === 'nokia'
                  ? 'Nokia 3310'
                  : settings.visualFilter === 'crt'
                  ? 'CRT Scanlines'
                  : 'Tactile Arcade HD'}
              </div>
            </div>
            <button
              type="button"
              onClick={onResetDefaults}
              className="ml-space-xs px-space-sm py-1.5 rounded-full bg-surface-container hover:bg-surface-container-highest text-on-surface font-label-sm text-label-sm transition-transform active:translate-y-0.5 cursor-pointer"
            >
              Reset Defaults
            </button>
          </div>
        </div>
      </div>

      {/* Main Settings Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
        {/* Left Column: Audio */}
        <div className="lg:col-span-7 flex flex-col gap-space-lg">
          <section className="bg-surface-container-lowest rounded-3xl p-space-lg shadow-[0_8px_20px_-4px_rgba(15,23,42,0.06)]">
            <div className="flex items-center justify-between pb-space-sm mb-space-md">
              <div className="flex items-center gap-space-sm">
                <div className="w-9 h-9 rounded-full bg-secondary-fixed flex items-center justify-center text-on-secondary-fixed">
                  <span className="material-symbols-outlined text-[20px]">volume_up</span>
                </div>
                <div>
                  <h2 className="font-headline-sm text-headline-sm text-on-surface font-bold">Nostalgic Audio Deck</h2>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Web Audio synth cues, chiptune BGM &amp; volume calibration
                  </p>
                </div>
              </div>
            </div>

            {/* Master Volume */}
            <div className="bg-surface-container-low rounded-2xl p-space-md mb-space-md">
              <div className="flex items-center justify-between mb-space-xs">
                <label className="font-label-md text-label-md text-on-surface flex items-center gap-1.5 font-bold" htmlFor="master-volume-range">
                  <span className="material-symbols-outlined text-primary text-[18px]">equalizer</span>
                  Master Volume
                </label>
                <div className="flex items-center gap-space-xs font-label-md text-label-md text-primary font-bold">
                  <span>{settings.masterVolume}%</span>
                </div>
              </div>
              <input
                id="master-volume-range"
                type="range"
                min="0"
                max="100"
                value={settings.masterVolume}
                onChange={(e) => onUpdateSettings({ masterVolume: Number(e.target.value) })}
                className="w-full h-3 bg-surface-container-highest rounded-full appearance-none cursor-pointer accent-primary my-3"
              />
              <div className="flex items-center justify-between gap-1 pt-1">
                <span className="font-label-sm text-label-sm text-on-surface-variant">-∞</span>
                <div className="flex-1 flex gap-1 items-center px-2">
                  {Array.from({ length: 10 }).map((_, idx) => {
                    const lit = idx < activeLeds;
                    const color =
                      idx >= 8
                        ? 'bg-primary-container'
                        : idx >= 5
                        ? 'bg-tertiary-fixed-dim'
                        : 'bg-secondary-container';
                    return (
                      <div
                        key={idx}
                        className={`h-2 flex-1 rounded-sm ${lit ? color : 'bg-surface-dim opacity-40'}`}
                      />
                    );
                  })}
                </div>
                <span className="font-label-sm text-label-sm text-primary">+6dB</span>
              </div>
            </div>

            {/* SFX Toggle + Test */}
            <div className="bg-surface-container-low rounded-2xl p-space-md mb-space-md">
              <div className="flex items-center justify-between mb-space-sm">
                <div>
                  <div className="font-label-md text-label-md text-on-surface font-bold">Sound Effects (SFX)</div>
                  <div className="font-body-sm text-body-sm text-on-surface-variant">
                    Bounce springs, hoop chime rings &amp; pop cues
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.sfxEnabled}
                  onClick={() => onUpdateSettings({ sfxEnabled: !settings.sfxEnabled })}
                  className={`w-14 h-8 rounded-full p-1 transition-colors relative flex items-center shadow-[inset_0_2px_4px_rgba(0,0,0,0.15)] cursor-pointer ${
                    settings.sfxEnabled ? 'bg-secondary-container' : 'bg-inverse-surface'
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-full bg-surface-container-lowest shadow-md transform transition-transform ${
                      settings.sfxEnabled ? 'translate-x-6' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className="mt-space-sm pt-space-xs">
                <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider block mb-space-xs">
                  Test SFX Audio Cues:
                </span>
                <div className="grid grid-cols-3 gap-space-sm">
                  <button
                    type="button"
                    onClick={() => handleTestSfx('jump')}
                    className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-2xl bg-surface-container hover:bg-surface-container-high active:translate-y-0.5 shadow-[0_3px_0_0_#cfdaf2] cursor-pointer"
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-primary-container" />
                    <span className="font-label-md text-label-md text-on-surface font-bold">Boing!</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTestSfx('ring')}
                    className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-2xl bg-surface-container hover:bg-surface-container-high active:translate-y-0.5 shadow-[0_3px_0_0_#cfdaf2] cursor-pointer"
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-tertiary-container" />
                    <span className="font-label-md text-label-md text-on-surface font-bold">Ring Ding!</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTestSfx('pop')}
                    className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-2xl bg-surface-container hover:bg-surface-container-high active:translate-y-0.5 shadow-[0_3px_0_0_#cfdaf2] cursor-pointer"
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-error" />
                    <span className="font-label-md text-label-md text-on-surface font-bold">Spike Pop!</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Music Toggle & Style */}
            <div className="bg-surface-container-low rounded-2xl p-space-md">
              <div className="flex items-center justify-between mb-space-sm">
                <div>
                  <div className="font-label-md text-label-md text-on-surface font-bold">Background Music</div>
                  <div className="font-body-sm text-body-sm text-on-surface-variant">
                    Looping arcade soundtrack while playing
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.musicEnabled}
                  onClick={() => onUpdateSettings({ musicEnabled: !settings.musicEnabled })}
                  className={`w-14 h-8 rounded-full p-1 transition-colors relative flex items-center shadow-[inset_0_2px_4px_rgba(0,0,0,0.15)] cursor-pointer ${
                    settings.musicEnabled ? 'bg-secondary-container' : 'bg-inverse-surface'
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-full bg-surface-container-lowest shadow-md transform transition-transform ${
                      settings.musicEnabled ? 'translate-x-6' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-sm mt-2">
                {[
                  { id: 'chiptune', label: 'Classic 8-Bit Chiptune', desc: 'Square-wave retro buzzer tones', icon: 'radio' },
                  { id: 'modern', label: 'Modern HD Arcade', desc: 'Warm synth triangle melody', icon: 'music_cast' },
                ].map((opt) => {
                  const selected = settings.bgmStyle === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onUpdateSettings({ bgmStyle: opt.id })}
                      className={`p-space-md rounded-2xl text-left transition-all flex flex-col gap-1 cursor-pointer ${
                        selected
                          ? 'bg-secondary-fixed shadow-[0_4px_0_0_#00668a]'
                          : 'bg-surface-container-highest/60 hover:bg-surface-container-highest'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-label-md text-label-md text-on-surface font-bold">{opt.label}</span>
                        <span className="material-symbols-outlined text-secondary text-[20px]">{opt.icon}</span>
                      </div>
                      <span className="font-body-sm text-body-sm text-on-surface-variant">{opt.desc}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        </div>

        {/* Right Column: Visual Filters & Save Data */}
        <div className="lg:col-span-5 flex flex-col gap-space-lg">
          <section className="bg-surface-container-lowest rounded-3xl p-space-lg shadow-[0_8px_20px_-4px_rgba(15,23,42,0.06)]">
            <div className="flex items-center gap-space-sm mb-space-md">
              <div className="w-9 h-9 rounded-full bg-tertiary-fixed flex items-center justify-center text-on-tertiary-fixed">
                <span className="material-symbols-outlined text-[20px]">filter_vintage</span>
              </div>
              <div>
                <h2 className="font-headline-sm text-headline-sm text-on-surface font-bold">Screen &amp; Optics Filters</h2>
                <p className="font-body-sm text-body-sm text-on-surface-variant">Choose your display look</p>
              </div>
            </div>

            <div className="flex flex-col gap-space-sm">
              {[
                {
                  id: 'hd',
                  title: 'Modern HD Glossy',
                  desc: 'High frame-rate clay gloss, plump lighting & smooth shadows.',
                  icon: 'auto_awesome',
                },
                {
                  id: 'crt',
                  title: 'CRT Scanlines',
                  desc: 'Interlaced phosphor scanlines over the game canvas.',
                  icon: 'tv',
                },
                {
                  id: 'nokia',
                  title: 'Nokia Monochrome',
                  desc: 'Classic greenish dot-matrix LCD simulation.',
                  icon: 'grid_4x4',
                },
              ].map((f) => {
                const active = settings.visualFilter === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => onUpdateSettings({ visualFilter: f.id })}
                    className={`text-left p-space-md rounded-2xl transition-all flex items-center justify-between gap-3 cursor-pointer ${
                      active
                        ? 'bg-secondary-fixed shadow-[0_4px_0_0_#00668a]'
                        : 'bg-surface-container-low hover:bg-surface-container shadow-[0_3px_0_0_#d8e3fb]'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span className="w-8 h-8 rounded-full bg-inverse-surface text-surface-container-lowest flex items-center justify-center shrink-0 mt-0.5">
                        <span className="material-symbols-outlined text-[16px]">{f.icon}</span>
                      </span>
                      <div>
                        <div className="font-label-md text-label-md text-on-surface font-bold">{f.title}</div>
                        <div className="font-body-sm text-body-sm text-on-surface-variant">{f.desc}</div>
                      </div>
                    </div>
                    <span
                      className={`material-symbols-outlined ${
                        active ? 'text-secondary icon-filled' : 'text-surface-dim'
                      }`}
                    >
                      {active ? 'check_circle' : 'radio_button_unchecked'}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="bg-surface-container-lowest rounded-3xl p-space-lg shadow-[0_8px_20px_-4px_rgba(15,23,42,0.06)]">
            <h2 className="font-headline-sm text-headline-sm text-on-surface font-bold mb-1">Save Data</h2>
            <p className="font-body-sm text-body-sm text-on-surface-variant mb-space-md">
              Resetting progress will lock stages 2+ and clear your local high scores.
            </p>
            <button
              type="button"
              onClick={onResetProgress}
              className="w-full py-3 px-4 rounded-full bg-error-container text-on-error-container font-label-md text-label-md font-bold hover:bg-error hover:text-on-error transition-colors cursor-pointer"
            >
              Reset Campaign Progress
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}
