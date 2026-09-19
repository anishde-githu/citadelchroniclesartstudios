import React, { createContext, useContext, useState } from "react";
import { initialState } from "./initialState.js";

const OrderContext = createContext(null);

export function OrderProvider({ children }) {
  const [state, setState] = useState(initialState);
  return (
    <OrderContext.Provider value={{ state, setState }}>
      {children}
    </OrderContext.Provider>
  );
}

export function useOrder() {
  const ctx = useContext(OrderContext);
  if (!ctx) throw new Error("useOrder must be used within an OrderProvider");
  return ctx;
}

// Small helper for the common "merge a patch into one section" update,
// e.g. updateSection(setState, "customer", { name: "Ada" })
export function updateSection(setState, section, patch) {
  setState((prev) => ({ ...prev, [section]: { ...prev[section], ...patch } }));
}
