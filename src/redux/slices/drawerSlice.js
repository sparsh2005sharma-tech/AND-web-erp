// drawerSlice.js
import { createSlice } from '@reduxjs/toolkit';
import { logoutUser } from './authSlice';

const initialState={
  isOpen: true ,
  modal: false
}

export const drawerSlice = createSlice({
  name: 'drawer',
  initialState: initialState,
  reducers: {
    toggleDrawer: (state) => {
      state.isOpen = !state.isOpen;
    },
    setDrawer: (state, action) => {
      state.isOpen = action.payload;
    },
    openModal: (state) => {
      state.modal = true;
    },
    closeModal: (state) => {
      state.modal = false;
    },
    setModal: (state, action) => {
      state.modal = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(logoutUser, (state) => {
      return initialState;
    });
  },
});

export const { toggleDrawer,setDrawer, openModal, closeModal, setModal } = drawerSlice.actions;



export default drawerSlice.reducer;
