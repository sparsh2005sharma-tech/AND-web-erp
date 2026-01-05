import { createSlice } from "@reduxjs/toolkit";
import { ToastAnimationKeys } from "../../utilities/constant";
import { logoutUser } from "./authSlice";

const initialState = {
  isInitialLoad:true,
  toastMessage: "",
  toastVariant: "alert",
  toastAnchorOrigin: { vertical: "top", horizontal: "center" },
  toastTransition: ToastAnimationKeys.Grow,
  toastAlert: {
    variant: "filled",
    color: "primary",
  },
  toastActionButton: false,
  toastCloseButton: true,
  showLoader: false,
  isDrawerOpened: false,
  visibleCols: [],
  lastUpdate: {},
  openFilterModal:false,
  appliedFilters:{},
  filterCount: 0,
  chartValueKey: "",
  chartValueHeader: "",
  selectedOpt: [],

};

const commonSlice = createSlice({
  name: "common",
  initialState,
  reducers: {
    setCurrentPath(state,action){
      state.currentPath=action?.payload ?? ""
    },
    setIsInitailLoad(state,action){
      state.isInitialLoad=action?.payload ?? ""
    },
    showToast(state, action) {
      const {
        message = "",
        variant = "alert",
        anchorOrigin = { vertical: "top", horizontal: "center" },
        transition = ToastAnimationKeys.Grow,
        alert = { variant: "filled", color: "success" },
        actionButton = false,
        closeButton = true,
      } = action.payload;
      state.toastMessage = message;
      state.toastVariant = variant;
      state.toastAnchorOrigin = anchorOrigin;
      state.toastTransition = transition;
      state.toastAlert = alert;
      state.toastActionButton = actionButton;
      state.toastCloseButton = closeButton;
    },
    hideToast(state) {
      state.toastMessage = "";
    },
    setLoader(state, action) {
      state.showLoader = action.payload || false;
    },
    setVisibleCols(state, action) {
      state.visibleCols = action.payload || [];
    },
    setLastUpdate(state, action) {
      state.lastUpdate = action.payload || {};
    },
    setAppliedFilters(state, action) {
      const newFilter = action?.payload ?? {};
      // Merge the new filter into the existing `appliedFilters` object
      state.appliedFilters = {
        ...state.appliedFilters,
        ...newFilter,
      };
    },    
    updatefilterCount(state, action) {
      state.filterCount = action.payload || 0;
    },
    setChartParams(state, action) {
      state.chartValueKey = action.payload.chartValueKey || "";
      state.chartValueHeader = action.payload.chartValueHeader || "";
    },
    setSelectedOpt(state, action) {
      state.selectedOpt = action.payload || [];
    },
  },
  extraReducers: (builder) => {
    builder.addCase(logoutUser, (state) => {
      return initialState;
    });
  },
});

export const {
  setCurrentPath,
  setIsInitailLoad,
  showToast,
  hideToast,
  setLoader,
  setVisibleCols,
  setLastUpdate,
  setAppliedFilters,
  updatefilterCount,
  setChartParams,
  setSelectedOpt,
} = commonSlice.actions;

export default commonSlice.reducer;
