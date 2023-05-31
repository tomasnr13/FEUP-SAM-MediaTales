import { createContext, useState, useEffect } from "react";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [auth, setAuth] = useState('');

    useEffect(() => {
        // Retrieve auth value from localStorage on component mount
        const storedAuth = localStorage.getItem('auth');
        if (storedAuth) {
            setAuth(storedAuth);
        }
    }, []);

    useEffect(() => {
        // Store auth value in localStorage whenever it changes
        localStorage.setItem('auth', auth);
    }, [auth]);

    return (
        <AuthContext.Provider value={{ auth, setAuth }}>
            {children}
        </AuthContext.Provider>
    );
};

export default AuthContext;
