import {configureStore, createSlice, PayloadAction} from '@reduxjs/toolkit';
import {Data, seed} from './logic';

// One slice holds the app data. logic.ts computes each next Data; the store replaces it through a dispatched action.
export function makeStore(initial?: Data) {
  const slice = createSlice({
    name: 'revline',
    initialState: (initial ?? seed()) as Data,
    reducers: {replace: (_s, a: PayloadAction<Data>) => a.payload},
  });
  const store = configureStore({reducer: {data: slice.reducer}, middleware: g => g({serializableCheck: false, immutableCheck: false})});
  return {store, actions: slice.actions};
}
