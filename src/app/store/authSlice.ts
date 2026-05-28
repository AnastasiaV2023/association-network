import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { User } from '../profile/services/auth';

interface AuthState {
  currentUser: User | null;
  isAuthenticated: boolean;
}

const initialState: AuthState = {
  currentUser: null,
  isAuthenticated: false,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<User>) => {
      state.currentUser = action.payload;
      state.isAuthenticated = true;
    },
    updateUser: (state, action: PayloadAction<User>) => {
      state.currentUser = action.payload;
    },
    logout: (state) => {
      state.currentUser = null;
      state.isAuthenticated = false;
    },
    loadUserFromStorage: (state, action: PayloadAction<User | null>) => {
      if (action.payload) {
        state.currentUser = action.payload;
        state.isAuthenticated = true;
      }
    },
  },
});

export const { setUser, updateUser, logout, loadUserFromStorage } = authSlice.actions;
export default authSlice.reducer;
