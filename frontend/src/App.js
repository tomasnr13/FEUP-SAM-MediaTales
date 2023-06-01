import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import './App.css';

import RegisterPage from './pages/RegisterPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import UserPage from './pages/UserPage.jsx';
// import ProfilePage from './pages/ProfilePage/ProfilePage.jsx';


function App() {
  return (
    <Router>
      <Routes>
        <Route exact path="/" element={<UserPage/>} />
        <Route path="/register" element={<RegisterPage/>} />
        <Route path="/login" element={<LoginPage/>} />
        {/* <Route path="/users/:username" element={<ProfilePage />} /> */}
      </Routes>
    </Router>
  );
}

export default App;
