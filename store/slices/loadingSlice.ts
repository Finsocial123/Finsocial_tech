// store/slices/loadingSlice.ts
import { createSlice } from "@reduxjs/toolkit";

const loadingSlice = createSlice({
  name: "loading",
  initialState: false,   // false = "background not yet ready"
  reducers: {
    loadingComplete: () => true,  // true = "background rendered, hide loader"
  },
});

export const { loadingComplete } = loadingSlice.actions;
export default loadingSlice.reducer;