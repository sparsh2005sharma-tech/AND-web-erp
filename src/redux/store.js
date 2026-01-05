import { configureStore } from "@reduxjs/toolkit";
import { persistStore, persistReducer } from "redux-persist";
import storageSession from "redux-persist/lib/storage/session";
import { AuthSlice, CommonSlice, ConfigSlice, DrawerSlice } from "./slices";
import * as apis from "../services";
import { logoutUser } from "./slices/authSlice";
import { getObj } from "../utilities/utils";

const apiReducers = Object.fromEntries(
  Object.entries(apis).map(([key, api]) => [api.reducerPath, api.reducer])
);

const apiMiddlewares = Object.values(apis).map((api) => api.middleware);

const persistedReducer = (slice, key) =>
  persistReducer(
    {
      key: key,
      storage: storageSession,
    },
    slice
  );

const resetRTKQueryCache = (store) => (next) => (action) => {
  if (action.type === logoutUser.type) {
    Object.values(apis).forEach((api) =>
      store.dispatch(api.util.resetApiState())
    );
  }
  return next(action);
};

const store = configureStore({
  devTools: !import.meta.env.PROD,
  reducer: {
    auth: AuthSlice,
    common: persistedReducer(CommonSlice, "common"),
    config: ConfigSlice,
    drawer: DrawerSlice,
    ...apiReducers,
  },
  middleware: (getDefaultMiddleware) => {
    return getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ["persist/PERSIST", "persist/REHYDRATE"],
      },
    }).concat([...apiMiddlewares, resetRTKQueryCache]);
  },
});

export default store;

export const persistor = persistStore(store);
