import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import AuthContext from "./context/AuthProvider";
import './App.css';

import RegisterPage from './pages/RegisterPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import ProfilePage from './pages/ProfilePage/ProfilePage';
import HomePage from './pages/HomePage/HomePage';

function App() {
  const auth = useContext(AuthContext);

  const guest = () => {
    console.log("guest");
    return (
      <Router>
        <Routes>
            <Route path="/register" element={<RegisterPage/>} />
            <Route path="/login" element={<LoginPage/>} />
            <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      </Router>
    );
  };

  const authenticated = () => {
    console.log("authenticated");
    return (
      <Router>
        <Routes>
            <Route path="/users/:username" element={<ProfilePage />} />
            <Route path="/search" element={<ProfilePage />} />
            <Route path="/" element={<HomePage />} />
            <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Router>
    );
  };

  return <>{auth.auth === "null" ? guest() : authenticated()}</>;
}

export default App;
