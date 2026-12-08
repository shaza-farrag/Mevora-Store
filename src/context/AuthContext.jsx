import {
  createContext,
  useState,
  useEffect,
  useMemo,
  useCallback,
} from "react";

import {
  GetMe,
  Login,
  Logout,
} from "../api/auth.api.jsx";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchSession = useCallback(async () => {
    try {
      const response = await GetMe();
      setUser(response.data.user);
      return response.data.user;
    } catch {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    const initializeSession = async () => {
      try {
        const response = await GetMe();
        if (isMounted) {
          setUser(response.data.user);
        }
      } catch {
        if (isMounted) {
          setUser(null);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    initializeSession();

    return () => {
      isMounted = false;
    };
  }, []);

  const LoginUser = useCallback(async (payload) => {
    const { data } = await Login(payload);

    if (data?.token) {
      localStorage.setItem("token", data.token);
    }

    await fetchSession();

    return data;
  }, [fetchSession]);

  const LogoutUser = useCallback(async () => {
    try {
      await Logout();
    } finally {
      localStorage.removeItem("token");
      setUser(null);
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      LoginUser,
      LogoutUser,
      refreshSession: fetchSession,
    }),
    [user, loading, LoginUser, LogoutUser, fetchSession]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;