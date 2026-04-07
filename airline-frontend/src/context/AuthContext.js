import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem("airline_user");
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const persistUser = (userData) => {
    localStorage.setItem("airline_user", JSON.stringify(userData));
    setUser(userData);
  };

  const login = (userData) => {
    persistUser(userData);
  };

  const updateUser = (userData) => {
    persistUser({
      ...user,
      ...userData,
      token: userData?.token || user?.token,
    });
  };

  const logout = () => {
    localStorage.removeItem("airline_user");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, updateUser, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
