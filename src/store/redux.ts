import { configureStore, combineReducers } from "@reduxjs/toolkit";
import factoryReducer from "./slices/factorySlice";
import userReducer from "./slices/userSlice";
import anthologyReducer from "./slices/anthologySlice";
import dappReducer from "./slices/dappSlice";
import localAnthologyReducer from "./slices/localAnthologySlice";
import connectReducer from "./slices/connectSlice";
import discoveredMemoriesReducer from "./slices/discoveredMemoriesSlice";
import { migratePersistedState } from "./persistMigration";
import {
  createSafePersistStorage,
  PERSIST_QUOTA_EVENT,
} from "@src/utils/persistStorage";

import {
  persistStore,
  persistReducer,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from "redux-persist";

const browserStorage = (() => {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch (error) {
    console.error("localStorage is unavailable:", error);
    return null;
  }
})();

const storage = browserStorage
  ? createSafePersistStorage(browserStorage, (error) => {
      console.error("redux-persist storage error:", error);
      window.dispatchEvent(new CustomEvent(PERSIST_QUOTA_EVENT));
    })
  : {
      getItem: async () => null,
      setItem: async () => {},
      removeItem: async () => {},
    };

const persistConfig = {
  key: "root",
  version: 1,
  migrate: (
    state: Parameters<typeof migratePersistedState>[0],
    version: number
  ) => Promise.resolve(migratePersistedState(state, version)),
  storage,
  //whitelist: ["anthology", "factory", "user"], // slices gestionados por redux-persist
};

const rootReducer = combineReducers({
  factory: factoryReducer,
  user: userReducer,
  anthology: anthologyReducer,
  dapp: dappReducer,
  localAnthology: localAnthologyReducer,
  connect: connectReducer,
  discoveredMemories: discoveredMemoriesReducer,
});

const persistedReducer = persistReducer(persistConfig, rootReducer);

const store = configureStore({
  reducer: persistedReducer,
  //devTools: true,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});
const persistor = persistStore(store);

export { store, persistor };

// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<typeof store.getState>;
// Inferred type: {posts: PostsState, comments: CommentsState, users: UsersState}
export type AppDispatch = typeof store.dispatch;
