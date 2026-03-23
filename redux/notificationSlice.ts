import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  unseenCount: 0,
};

const notificationSlice = createSlice({
  name: 'notification',
  initialState,
  reducers: {
    setUnseenCount: (state, action) => {
      state.unseenCount = action.payload;
    },
  },
});

export const { setUnseenCount } = notificationSlice.actions;
export default notificationSlice.reducer;