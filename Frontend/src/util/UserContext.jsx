import React, { useState, useEffect, createContext, useContext } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { toast } from "react-toastify";

const UserContext = createContext();

const UserContextProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const userInfoString = localStorage.getItem("userInfo");
    const path = location.pathname;

    if (userInfoString) {
      try {
        const userInfo = JSON.parse(userInfoString);
        setUser(userInfo);
        if (path === "/" || path === "/login") {
          navigate("/discover");
        }
      } catch (error) {
        console.error("Error parsing userInfo:", error);
      }
    } else {
      const publicPaths = ["/", "/login", "/register", "/about_us", "/discover"];
      // Also allow dynamic paths if any, but currently only specific static paths are expected.
      if (!publicPaths.includes(path) && !path.startsWith("/profile") && !path.startsWith("/rating") && !path.startsWith("/report")) {
        navigate("/login");
      }
    }
  }, [location.pathname, navigate]);

  const isDemo = user?.isDemo || false;

  return <UserContext.Provider value={{ user, setUser, isDemo }}>{children}</UserContext.Provider>;
};

const useUser = () => {
  return useContext(UserContext);
};

export { UserContextProvider, useUser };
