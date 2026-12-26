import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

/** Transposition is limited to -7..+7 semitones, like the desktop app's menu. */
export const MIN_SEMITONES = -7;
export const MAX_SEMITONES = 7;
/** Each press of ⊕ / ⊖ moves the scroll speed by this many percent. */
export const SPEED_STEP = 3;
/** Highest speed in %: the largest multiple of SPEED_STEP below 100 (99). */
export const MAX_SPEED_PERCENT = 99;

export interface SongControlsState {
  /** Semitone offset, MIN_SEMITONES..MAX_SEMITONES. */
  semitones: number;
  /** Spell accidentals as sharps (♯) instead of flats (♭). Default: sharps. */
  useSharps: boolean;
  /** Auto-scroll speed in percent: 0 = stopped, 0..99 in steps of 3. */
  speed: number;
  /** True while the auto-scroll is paused with the chevron button (keeps the %). */
  paused: boolean;
  /**
   * True while the controls bar has replaced the header search box (scrolling
   * down past it).  Lives here so the header (App) and the song page can share
   * the same controls.
   */
  stuck: boolean;
}

const initialState: SongControlsState = {
  semitones: 0,
  useSharps: true,
  speed: 0,
  paused: false,
  stuck: false,
};

const songControlsSlice = createSlice({
  name: 'songControls',
  initialState,
  reducers: {
    transposeBy(state, action: PayloadAction<number>) {
      state.semitones = Math.max(
        MIN_SEMITONES,
        Math.min(MAX_SEMITONES, state.semitones + action.payload),
      );
    },
    setUseSharps(state, action: PayloadAction<boolean>) {
      state.useSharps = action.payload;
    },
    toggleAccidentals(state) {
      state.useSharps = !state.useSharps;
    },
    speedBy(state, action: PayloadAction<number>) {
      state.speed = Math.max(
        0,
        Math.min(MAX_SPEED_PERCENT, state.speed + action.payload),
      );
      // At 0% there is nothing to pause any more.
      if (state.speed === 0) state.paused = false;
    },
    togglePaused(state) {
      state.paused = !state.paused;
    },
    setStuck(state, action: PayloadAction<boolean>) {
      state.stuck = action.payload;
    },
    resetSongControls() {
      return initialState;
    },
  },
});

export const {
  transposeBy,
  setUseSharps,
  toggleAccidentals,
  speedBy,
  togglePaused,
  setStuck,
  resetSongControls,
} = songControlsSlice.actions;
export default songControlsSlice.reducer;
