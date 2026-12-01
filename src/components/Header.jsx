import React from 'react';

export function Header({
  activeScreen,
  onNavigate,
  highScore,
  sfxEnabled,
  musicEnabled,
  onToggleSfx,
  onToggleMusic,
}) {
  const navItems = [
    { id: 'home', label: 'Title / Home' },
    { id: 'gameplay', label: 'Active Gameplay' },
    { id: 'levels', label: 'World Select' },
    { id: 'settings', label: 'Settings' },
  ];

  return (
    <header className="fixed top-0 w-full z-50 bg-surface-container-lowest/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
      <div className="h-16 md:h-20 max-w-7xl mx-auto px-margin md:px-margin-tablet lg:px-margin-desktop flex items-center justify-between gap-space-sm md:gap-space-md">
        {/* Left Brand & Nokia Status */}
        <div className="flex items-center gap-space-md">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="flex items-center gap-space-sm cursor-pointer group"
          >
            <div className="w-8 h-8 md:w-9 md:h-9 rounded-full bg-gradient-to-br from-[#ff6b7a] via-[#e7112d] to-[#7f0012] shadow-[0_3px_0_0_#930017,inset_0_2px_4px_rgba(255,255,255,0.6)] flex items-center justify-center relative group-hover:scale-105 transition-transform">
              <div className="w-2.5 h-1.5 rounded-full bg-white/80 -rotate-25 -translate-x-1 -translate-y-1.5" />
            </div>
            <span className="font-headline-sm text-headline-sm text-primary tracking-tight hidden sm:inline-block font-extrabold">
              BOUNCE ARCADE
            </span>
          </button>

          <div className="hidden xl:flex items-center gap-space-xs bg-surface-container px-space-sm py-1 rounded-full shadow-[inset_0_2px_0_0_rgba(255,255,255,0.45)]">
            <div className="flex items-center gap-0.5 text-secondary">
              <span className="material-symbols-outlined text-[16px]">signal_cellular_alt</span>
              <span className="font-label-sm text-label-sm text-on-secondary-container tracking-wider">NOK-3310</span>
            </div>
            <div className="w-px h-3 bg-outline-variant mx-1" />
            <div className="flex items-center gap-0.5 text-secondary">
              <span className="material-symbols-outlined text-[16px]">battery_full</span>
              <span className="font-label-sm text-label-sm text-on-secondary-container">100%</span>
            </div>
          </div>
        </div>

        {/* Center Navigation */}
        <nav className="flex items-center gap-1 p-1 bg-surface-container-low rounded-full overflow-x-auto max-w-full">
          {navItems.map((item) => {
            const isActive = activeScreen === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={
                  isActive
                    ? 'px-3 md:px-space-md py-1.5 transition-all bg-primary-container text-on-primary-container font-label-md text-[12px] md:text-[13px] rounded-full shadow-[0_4px_0_0_#930017] whitespace-nowrap cursor-pointer'
                    : 'px-3 md:px-space-md py-1.5 font-label-md text-[12px] md:text-[13px] text-on-surface-variant hover:text-on-surface hover:bg-surface-container-highest transition-all rounded-full whitespace-nowrap cursor-pointer'
                }
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right HUD: Hi-Score & Quick Audio */}
        <div className="flex items-center gap-space-sm shrink-0">
          <div className="hidden sm:flex items-center gap-space-xs bg-surface-container-high px-space-sm py-1 rounded-full shadow-[inset_0_2px_0_0_rgba(255,255,255,0.45)]">
            <span className="material-symbols-outlined text-[16px] text-tertiary-container icon-filled">military_tech</span>
            <span className="font-label-sm text-label-sm text-on-surface uppercase tracking-wide">HI-SCORE:</span>
            <span className="font-label-md text-label-md text-primary font-bold">
              {highScore.toLocaleString()}
            </span>
          </div>

          <div className="flex items-center gap-1 bg-surface-container-low p-1 rounded-full">
            <button
              type="button"
              onClick={onToggleSfx}
              aria-label="Toggle Audio SFX"
              title={sfxEnabled ? 'SFX On' : 'SFX Muted'}
              className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                sfxEnabled
                  ? 'bg-secondary-fixed text-on-secondary-fixed hover:bg-secondary-container'
                  : 'bg-surface-dim text-on-surface-variant'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">
                {sfxEnabled ? 'volume_up' : 'volume_off'}
              </span>
            </button>
            <button
              type="button"
              onClick={onToggleMusic}
              aria-label="Toggle Music"
              title={musicEnabled ? 'Music On' : 'Music Off'}
              className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                musicEnabled
                  ? 'bg-secondary-fixed text-on-secondary-fixed hover:bg-secondary-container'
                  : 'bg-surface-dim text-on-surface-variant'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">
                {musicEnabled ? 'music_note' : 'music_off'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
