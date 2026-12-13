
import {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

import {
  loginUser,
  registerUser,
  getProfile
} from "../api";

const AuthContext = createContext(null);


export function AuthProvider({ children }) {

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);


  useEffect(() => {

    async function loadUser() {

      const token = localStorage.getItem("token");

      if (token) {

        try {

          const response = await getProfile();

          setUser(response.data);

        } catch {

          localStorage.removeItem("token");

        }

      }

      setLoading(false);

    }

    loadUser();

  }, []);


  async function login(email, password) {

    const response = await loginUser({
      email,
      password
    });

    localStorage.setItem(
      "token",
      response.data.access_token
    );

    try {

      const profile = await getProfile();

      setUser(profile.data);

      return profile.data;

    } catch (error) {

      localStorage.removeItem("token");

      setUser(null);

      throw error;

    }

  }


  async function register(name, email, password) {

    return registerUser({
      name,
      email,
      password
    });

  }


  function logout() {

    localStorage.removeItem("token");

    setUser(null);

  }


  return (

    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        isAdmin: user?.role === "admin"
      }}
    >

      {children}

    </AuthContext.Provider>

  );

}


export function useAuth() {

  return useContext(AuthContext);

}
