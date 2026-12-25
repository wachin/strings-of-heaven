import { describe, expect, it } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { Provider } from 'react-redux';
import { bumpDataEpoch, createAppStore } from '@shared/store';
import { setChordDatabases } from '@shared/engine/chord_engine';
import guitarChords from '@shared/data/guitar_chords.json';
import pianoChords from '@shared/data/piano_chords.json';
import ukuleleChords from '@shared/data/ukulele_chords.json';
import { ChordPage } from '../pages/ChordPage';

const ALL = {
  guitar: guitarChords as never,
  piano: pianoChords as never,
  ukulele: ukuleleChords as never,
};
const NONE = { guitar: {} as never, piano: {} as never, ukulele: {} as never };

describe('ChordPage — chord databases still loading', () => {
  it('resolves the suffix of the URL once the databases finish loading', () => {
    // Cold page load: the effect runs before loadChordDatabases() resolves.
    setChordDatabases(NONE);
    const store = createAppStore();
    try {
      render(
        <Provider store={store}>
          <MemoryRouter initialEntries={['/chord/C/minor']}>
            <Routes>
              <Route path="/chord/:key/:suffix" element={<ChordPage />} />
            </Routes>
          </MemoryRouter>
        </Provider>,
      );
      // Without a database findEquivalentSuffix falls back to major.
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('C Major');

      setChordDatabases(ALL);
      act(() => {
        store.dispatch(bumpDataEpoch());
      });

      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('C Minor');
    } finally {
      setChordDatabases(ALL);
    }
  });
});
