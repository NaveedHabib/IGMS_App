// redux/chatSlice.ts
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  unseenChat: 0,
  chatId: "",
  currentchatId: "",
  messageId: "",
  chatRefresh: 0,
};

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    setUnseenChat: (state, action) => {
      state.unseenChat = action.payload;
    },
    setChatId: (state, action) => {
      state.chatId = action.payload;
    },
    setChatRefresh: (state) => {
      state.chatRefresh = state.chatRefresh + 1; // increment
    },
    setMessageId: (state, action) => {
      state.messageId = action.payload;
    },
     setCurrentChatId: (state, action) => {
      state.currentchatId = action.payload;
    },
  },
});


export const { setUnseenChat, setChatId, setChatRefresh, setMessageId, setCurrentChatId } = chatSlice.actions;
export default chatSlice.reducer;