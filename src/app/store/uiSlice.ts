import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface UIState {
  activeTab: string;
  showAuthModal: boolean;
  selectedChatId: string | null;
}

const initialState: UIState = {
  activeTab: 'feed',
  showAuthModal: false,
  selectedChatId: null,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setActiveTab: (state, action: PayloadAction<string>) => {
      state.activeTab = action.payload;
    },
    setShowAuthModal: (state, action: PayloadAction<boolean>) => {
      state.showAuthModal = action.payload;
    },
    setSelectedChatId: (state, action: PayloadAction<string | null>) => {
      state.selectedChatId = action.payload;
    },
  },
});

export const { setActiveTab, setShowAuthModal, setSelectedChatId } = uiSlice.actions;
export default uiSlice.reducer;
