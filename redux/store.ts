// redux/store.ts
import { configureStore } from '@reduxjs/toolkit';
import notificationReducer from './notificationSlice';
import chatReducer from './chatSlice';

const store = configureStore({
  reducer: {
    notification: notificationReducer,
    chat: chatReducer,
  },
});

export default store;