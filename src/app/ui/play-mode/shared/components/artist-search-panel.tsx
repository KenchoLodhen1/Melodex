import { Disc3, RotateCcw, Search } from "lucide-react";
import type { FormEvent } from "react";

import type { NormalizedArtist } from "@/lib/providers/types";

import {
  PLAY_MODE_PRIMARY_ACTION_CLASSNAME,
  PLAY_MODE_SECONDARY_ACTION_CLASSNAME,
  PLAY_MODE_SECTION_EYEBROW_CLASSNAME
} from "../class-names";
import type { PlayModeConfig } from "../types";

type ArtistSearchPanelProps = {
  config: PlayModeConfig;
  query: string;
  searchResults: NormalizedArtist[];
  compactScreenArtistResults: NormalizedArtist[];
  selectedArtist: NormalizedArtist | null;
  isGameOver: boolean;
  isSearching: boolean;
  onQueryChange: (value: string) => void;
  onSearchSubmit: (event: FormEvent<HTMLFormElement>) => void | Promise<void>;
  onArtistSelect: (artist: NormalizedArtist) => void | Promise<void>;
  onReset: () => void;
};

export function ArtistSearchPanel({
  config,
  query,
  searchResults,
  compactScreenArtistResults,
  selectedArtist,
  isGameOver,
  isSearching,
  onQueryChange,
  onSearchSubmit,
  onArtistSelect,
  onReset
}: ArtistSearchPanelProps) {
  function getArtistButtonClassName(artistId: string) {
    const baseClassName =
      "group relative overflow-hidden rounded-[1.55rem] border px-4 py-4 text-left transition duration-300 disabled:cursor-not-allowed disabled:opacity-70";

    if (selectedArtist?.id === artistId) {
      return `${baseClassName} border-[#8d78ff]/45 bg-[#12172a] shadow-[0_18px_40px_rgba(125,92,255,0.12)]`;
    }

    return `${baseClassName} border-white/10 bg-white/[0.05] hover:-translate-y-1 hover:border-white/18 hover:bg-white/[0.08]`;
  }

  function renderArtistButton(artist: NormalizedArtist) {
    return (
      <button
        className={getArtistButtonClassName(artist.id)}
        disabled={isGameOver}
        key={artist.id}
        onClick={() => onArtistSelect(artist)}
        type="button"
      >
        <div className="flex items-center gap-4">
          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-[1.15rem] border border-white/10 bg-[#0d1325]">
            {artist.imageUrl ? (
              <img alt={`${artist.name} artwork`} className="h-full w-full object-cover" src={artist.imageUrl} />
            ) : (
              <div className="grid h-full w-full place-items-center">
                <Disc3 className="text-white/38" size={22} />
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <strong className="block truncate text-base font-semibold text-white">{artist.name}</strong>
            <span className="mt-1 block text-sm text-white/48">{artist.provider}</span>
          </div>

          <span className="text-sm font-semibold text-white/56">
            {selectedArtist?.id === artist.id ? "Current" : "Load"}
          </span>
        </div>
      </button>
    );
  }

  return (
    <aside className="pb-6 xl:h-full xl:pb-0 xl:pr-8">
      <div className="mb-5 flex items-start justify-between gap-3">
        <div>
          <p className={PLAY_MODE_SECTION_EYEBROW_CLASSNAME}>{config.searchStepLabel}</p>
        </div>
        <button className={PLAY_MODE_SECONDARY_ACTION_CLASSNAME} onClick={onReset} type="button">
          <RotateCcw size={16} />
          {config.resetActionLabel}
        </button>
      </div>

      <form className="mb-5" onSubmit={onSearchSubmit}>
        <label className="mb-2 block text-sm font-semibold text-white/72" htmlFor="artist-search">
          {config.searchFieldLabel}
        </label>
        <div className="grid gap-3">
          <div className="flex items-center gap-3 rounded-[1.5rem] border border-white/10 bg-black/20 px-4 py-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
            <Search className="shrink-0 text-white/38" size={18} />
            <input
              autoCapitalize="none"
              autoComplete="off"
              autoCorrect="off"
              className="play-mode-search-input w-full bg-transparent text-lg text-white caret-white outline-none placeholder:text-white/28 disabled:cursor-not-allowed disabled:opacity-70"
              disabled={isGameOver}
              id="artist-search"
              name="artist-search"
              onChange={(event) => onQueryChange(event.target.value)}
              placeholder={config.searchPlaceholder}
              spellCheck={false}
              value={query}
            />
          </div>
          <button className={PLAY_MODE_PRIMARY_ACTION_CLASSNAME} disabled={isSearching || isGameOver} type="submit">
            <Search size={16} />
            {isSearching ? "Searching..." : config.searchActionLabel}
          </button>
        </div>
      </form>

      <div className="mb-4 flex items-center justify-between text-xs font-bold uppercase tracking-[0.22em] text-white/38">
        <span>Results</span>
        <span className="xl:hidden">{compactScreenArtistResults.length}</span>
        <span className="hidden xl:inline">{searchResults.length}</span>
      </div>

      <div className="grid gap-3 xl:hidden">
        {compactScreenArtistResults.length === 0 ? (
          <div className="rounded-[1.5rem] border border-dashed border-white/10 bg-black/10 px-5 py-6">
            <p className="text-base leading-7 text-white/52">{config.searchEmptyStateCopy}</p>
          </div>
        ) : (
          compactScreenArtistResults.map((artist) => renderArtistButton(artist))
        )}
      </div>

      <div className="hidden max-h-124 gap-3 overflow-y-auto pr-1 xl:grid">
        {searchResults.length === 0 ? (
          <div className="rounded-[1.5rem] border border-dashed border-white/10 bg-black/10 px-5 py-6">
            <p className="text-base leading-7 text-white/52">{config.searchEmptyStateCopy}</p>
          </div>
        ) : (
          searchResults.map((artist) => renderArtistButton(artist))
        )}
      </div>
    </aside>
  );
}
