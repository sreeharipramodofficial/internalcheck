import { ArrowRight, Check, Sparkles } from 'lucide-react';
import { CHARACTER_OPTIONS, getCharacterById } from '../data/characters';
import { soundFx } from '../lib/sound';

interface CharactersViewProps {
  studentName: string;
  selectedCharacterId: string;
  onSelectCharacter: (characterId: string) => void;
  onGoToQuestMap: () => void;
}

export function CharactersView({
  studentName,
  selectedCharacterId,
  onSelectCharacter,
  onGoToQuestMap,
}: CharactersViewProps) {
  const selected = getCharacterById(selectedCharacterId);

  function handlePick(id: string) {
    soundFx.chime();
    onSelectCharacter(id);
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="text-[12px] font-semibold text-light-on-surface-variant">
            Auditor Avatar · Uses your login name ({studentName})
          </span>
          <h1 className="font-headline text-[28px] leading-[34px] sm:text-[32px] sm:leading-[38px] font-bold text-[#384959] tracking-[-0.5px]">
            Choose Your Character
          </h1>
        </div>

        <button
          type="button"
          onClick={() => {
            soundFx.tap();
            onGoToQuestMap();
          }}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-[8px] bg-[#384959] hover:bg-[#6a89a7] text-white text-[14px] font-semibold transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
        >
          <span>Play on Quest Map</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Main Layout: Live Preview Pedestal + 5x4 Character Roster */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Equipped Character Pedestal — displays student's login name */}
        <aside className="lg:col-span-4 rounded-[12px] border-2 border-[#384959] bg-gradient-to-b from-[#384959] via-[#2e3e4d] to-[#24313d] text-white p-6 flex flex-col items-center text-center gap-5 shadow-[0_12px_26px_rgba(56,73,89,0.22)]">
          <div className="w-full flex items-center justify-between text-[11px] font-mono text-[#bdddfc]">
            <span className="inline-flex items-center gap-1.5 font-bold uppercase tracking-[0.06em]">
              <Sparkles className="w-3.5 h-3.5 text-[#88bdf2]" />
              Active Auditor
            </span>
            <span className="px-2 py-0.5 rounded-[4px] bg-[#88bdf2]/20 border border-[#88bdf2]/50 text-[#bdddfc] font-bold">
              EQUIPPED
            </span>
          </div>

          {/* Spotlight Stage */}
          <div className="relative w-full py-7 rounded-[10px] bg-[radial-gradient(circle_at_50%_45%,rgba(136,189,242,0.34),rgba(36,49,61,0.4)_70%)] border border-[#6a89a7]/50 flex flex-col items-center justify-center overflow-hidden">
            <div
              className="absolute inset-0 opacity-15 pointer-events-none"
              style={{
                backgroundImage:
                  'linear-gradient(to right, #bdddfc 1px, transparent 1px), linear-gradient(to bottom, #bdddfc 1px, transparent 1px)',
                backgroundSize: '24px 24px',
              }}
            />
            <img
              src={selected.src}
              alt={`${studentName} character`}
              className="relative z-10 w-36 h-36 object-contain animate-char-bob drop-shadow-[0_10px_14px_rgba(0,0,0,0.45)]"
              style={{ imageRendering: 'pixelated' }}
              draggable={false}
            />
            <div className="relative z-10 w-24 h-4 rounded-full bg-black/35 -mt-2" />
          </div>

          <div className="flex flex-col gap-1">
            <h2 className="font-headline text-[24px] leading-[28px] font-bold text-white">
              {studentName}
            </h2>
            <p className="text-[12px] text-[#bdddfc]/85">
              Walks with your name in every quest map &amp; appears on the Leaderboard.
            </p>
          </div>

          {/* Preview inside Leaderboard Mini-Row */}
          <div className="w-full rounded-[10px] bg-[#1e2a35]/80 border border-[#6a89a7]/45 px-3.5 py-2.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className="w-9 h-9 rounded-full bg-[#384959] border-2 flex items-center justify-center overflow-hidden shrink-0"
                style={{ borderColor: selected.accent }}
              >
                <img
                  src={selected.src}
                  alt={studentName}
                  className="w-8 h-8 object-contain translate-y-0.5"
                  style={{ imageRendering: 'pixelated' }}
                />
              </div>
              <div className="text-left min-w-0">
                <div className="text-[13px] font-semibold text-white truncate">
                  {studentName}
                </div>
                <div className="text-[10px] text-[#bdddfc]/80 font-mono">
                  Leaderboard Badge
                </div>
              </div>
            </div>
            <Check className="w-4 h-4 text-[#88bdf2] shrink-0" />
          </div>

          <button
            type="button"
            onClick={() => {
              soundFx.tap();
              onGoToQuestMap();
            }}
            className="w-full h-12 rounded-[10px] border-2 border-white text-white font-headline text-[15px] font-bold tracking-[0.05em] inline-flex items-center justify-center gap-2 cursor-pointer play-btn-sheen"
          >
            <span>ENTER QUEST MAP</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </aside>

        {/* 5x4 Interactive Pixel-Art Roster Grid — no fictional character names */}
        <section
          aria-label="Character selection grid"
          className="lg:col-span-8 rounded-[12px] border-[4px] border-[#384959] overflow-hidden shadow-[0_12px_28px_rgba(56,73,89,0.2)]"
          style={{
            background:
              'radial-gradient(circle at 50% 35%, #84d15f 0%, #68b84f 58%, #549e44 100%)',
          }}
        >
          {/* Top Roster Bar */}
          <div className="flex items-center justify-between px-4 py-2.5 bg-[#384959] text-white border-b-2 border-[#23303c]">
            <span className="font-mono text-[12px] font-bold text-[#bdddfc] tracking-[0.04em]">
              CHOOSE YOUR LOOK · {CHARACTER_OPTIONS.length} STYLES
            </span>
            <span className="text-[12px] text-white/85">
              Tap any character to equip
            </span>
          </div>

          {/* 5x4 Character Grid with crisp white selection brackets */}
          <div
            className="relative p-4 sm:p-6 grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3 sm:gap-5"
            style={{
              backgroundImage:
                'radial-gradient(rgba(255,255,255,0.16) 1.5px, transparent 1.5px), radial-gradient(rgba(40,95,30,0.18) 1.5px, transparent 1.5px)',
              backgroundSize: '28px 28px',
              backgroundPosition: '0 0, 14px 14px',
            }}
          >
            {CHARACTER_OPTIONS.map((char) => {
              const isSelected = char.id === selected.id;
              return (
                <button
                  key={char.id}
                  type="button"
                  onClick={() => handlePick(char.id)}
                  aria-pressed={isSelected}
                  aria-label={`Select character style ${char.slot}`}
                  className={`group relative flex flex-col items-center justify-center rounded-[10px] py-4 px-2 transition-transform cursor-pointer focus:outline-none ${
                    isSelected
                      ? 'bg-[#2a3845]/20 scale-[1.05]'
                      : 'hover:bg-white/15 hover:-translate-y-0.5'
                  }`}
                >
                  {/* Crisp White Selection Corner Brackets + Top Triangle */}
                  {isSelected && (
                    <>
                      <span
                        aria-hidden="true"
                        className="absolute -top-1 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[8px] border-l-transparent border-r-[8px] border-r-transparent border-t-[10px] border-t-white drop-shadow-[0_2px_2px_rgba(0,0,0,0.35)] z-20"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute top-1 left-1 w-4 h-4 border-t-[3.5px] border-l-[3.5px] border-white rounded-tl-[4px] drop-shadow-[0_1px_1px_rgba(0,0,0,0.4)] z-20"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute top-1 right-1 w-4 h-4 border-t-[3.5px] border-r-[3.5px] border-white rounded-tr-[4px] drop-shadow-[0_1px_1px_rgba(0,0,0,0.4)] z-20"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute bottom-1 left-1 w-4 h-4 border-b-[3.5px] border-l-[3.5px] border-white rounded-bl-[4px] drop-shadow-[0_1px_1px_rgba(0,0,0,0.4)] z-20"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute bottom-1 right-1 w-4 h-4 border-b-[3.5px] border-r-[3.5px] border-white rounded-br-[4px] drop-shadow-[0_1px_1px_rgba(0,0,0,0.4)] z-20"
                      />
                    </>
                  )}

                  <div className="relative flex flex-col items-center">
                    <img
                      src={char.src}
                      alt={`Character style ${char.slot}`}
                      className={`w-[74px] h-[74px] sm:w-[86px] sm:h-[86px] object-contain drop-shadow-[0_4px_4px_rgba(24,52,20,0.42)] transition-transform ${
                        isSelected
                          ? 'animate-char-bob'
                          : 'group-hover:scale-105'
                      }`}
                      style={{ imageRendering: 'pixelated' }}
                      draggable={false}
                    />
                    <span
                      aria-hidden="true"
                      className="w-12 h-2 rounded-full bg-[#244f1c]/40 -mt-1.5"
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
