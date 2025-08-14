import React, { createContext, useContext, useState, useEffect } from "react";
import api from "../api/api";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("token") || null);
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  });

   // Parse JWT to extract claims
  function parseJwt(token) {
    try {
      return JSON.parse(atob(token.split('.')[1]));
    } catch {
      return null;
    }
  }
  
  const login = async (username, password) => {
    try {
      const res = await api.post("/Auth/login", { username, password });
      const { token: jwt } = res.data;
  
      // Decode the JWT to get role & username
      const decoded = parseJwt(jwt);
      console.log("Decoded JWT:", decoded);
  
      const userObj = {
        username: decoded?.["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name"] || username,
        role: decoded?.["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"] || null
      };
  
      setToken(jwt);
      setUser(userObj);
  
      localStorage.setItem("token", jwt);
      localStorage.setItem("user", JSON.stringify(userObj));
  
      return { success: true, user: userObj };
    } catch (err) {
      console.error("AuthContext.login error:", err?.response?.data || err.message);
      return { success: false, message: err?.response?.data || err.message };
    }
  };  


  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  };

  return (
    <AuthContext.Provider value={{ token, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
