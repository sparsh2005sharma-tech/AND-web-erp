import { createSlice } from "@reduxjs/toolkit";
import { logoutUser } from "./authSlice";

const initialState = {
  container: true,
  mode: "light",
  i18n: "en",
  themeDirection: "ltr",
  miniDrawer: false,
  menuOrientation: "vertical",
  fontFamily: `'Poppins',sans-serif`,
};

const configSlice = createSlice({
  name: "config",
  initialState,
  reducers: {
    changeContainer(state) {
      state.container = !state.container;
    },
    changeMode(state, action) {
      state.mode = action.payload;
    },
    changeLocalization(state, action) {
      state.i18n = action.payload;
    },
    changeDirection(state, action) {
      state.themeDirection = action.payload;
    },
    changeMiniDrawer(state, action) {
      state.miniDrawer = action.payload;
    },
    changeMenuOrientation(state, action) {
      state.menuOrientation = action.payload;
    },
    changeFontFamily(state, action) {
      state.fontFamily = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(logoutUser, (state) => {
      return {
        ...initialState,
        url: state.url 
      };
    });
  },
});

export const {
  changeContainer,
  changeMode,
  changeLocalization,
  changeDirection,
  changeMiniDrawer,
  changeMenuOrientation,
  changeFontFamily,
} = configSlice.actions;

export default configSlice.reducer;
