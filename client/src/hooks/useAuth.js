import { use } from "react";
import { AuthContext } from "../context/AuthContext.js";

export const useAuth = () => {
  const context = use(AuthContext);

  if (!context) {
    throw new Error("Client: useAuth csak <AuthProvider> alatt használható");
  }

  return context;
};
