import { createSlice } from "@reduxjs/toolkit";


const authSlice = createSlice({
  name: "auth",
  initialState: {
    isLoggedIn: false,
    access_token:"",
    user_details:{},
    user_type:"",
    fin_year:null,
    div:{},
  },
  reducers: {
    loginUser(state, action) {
      state.isLoggedIn = true;
      state.access_token=action?.payload?.access_token ?? "";
      state.user_details=action?.payload?.user_details ?? {};
      state.user_type=action?.payload?.user_type ?? "";
      state.fin_year=action?.payload?.fin_year ?? "";
      state.div=action?.payload?.div ?? {};
    },
    logoutUser(state, action) {
      state.isLoggedIn = false;
      sessionStorage.clear()
    },
  },
});

export const { loginUser, logoutUser } = authSlice.actions;

export default authSlice.reducer;
