"use client";

import { createContext, useContext } from "react";
import { CanvasStore, canvasStore } from "@/lib/stores/canvasStore";

const CanvasStoreContext = createContext<CanvasStore | null>(canvasStore);

export const CanvasStoreProvider = ({ children }: { children: React.ReactNode }) => (
  <CanvasStoreContext.Provider value={canvasStore}>{children}</CanvasStoreContext.Provider>
);

export const useCanvasStore = () => {
  const store = useContext(CanvasStoreContext);
  if (!store) {
    throw new Error("useCanvasStore must be used within a CanvasStoreProvider");
  }
  return store;
};
