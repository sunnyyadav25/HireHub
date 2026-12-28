
import { createContext, useContext, useState, useEffect } from "react";
import API from "../services/api";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    useEffect(() => {
        const verifyUser = async () => {
            const savedToken = localStorage.getItem("token");

            if (!savedToken) {
                localStorage.removeItem("user");
                setLoading(false);
                return;
            }

            try {
                const response = await API.get("/api/auth/me", {
                    headers: {
                        Authorization: `Bearer ${savedToken}`,
                    },
                });

                const verifiedUser = response.data.user;

                setToken(savedToken);
                setUser(verifiedUser);
                setIsAuthenticated(true);

                localStorage.setItem(
                    "user",
                    JSON.stringify(verifiedUser)
                );
            } catch (error) {
                console.error(
                    "User verification failed:",
                    error.response?.data || error.message
                );

                localStorage.removeItem("token");
                localStorage.removeItem("user");

                setToken(null);
                setUser(null);
                setIsAuthenticated(false);
            } finally {
                setLoading(false);
            }
        };

        verifyUser();
    }, []);

    const login = (userData, userToken) => {
        localStorage.setItem("token", userToken);
        localStorage.setItem("user", JSON.stringify(userData));

        setToken(userToken);
        setUser(userData);
        setIsAuthenticated(true);
    };

    const logout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        setToken(null);
        setUser(null);
        setIsAuthenticated(false);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                setUser,
                token,
                loading,
                isAuthenticated,
                login,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    return useContext(AuthContext);
};
