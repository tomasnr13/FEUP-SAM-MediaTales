import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import './App.css';

import RegisterPage from './pages/RegisterPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import ProfilePage from './pages/ProfilePage/ProfilePage';
import HomePage from './pages/HomePage/HomePage';
import CreateTalePage from './pages/CreateTalePage/CreateTalePage';
import ViewTalePage from './pages/ViewTalePage/ViewTalePage';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/register" element={<RegisterPage/>} />
        <Route path="/login" element={<LoginPage/>} />
        <Route path="/users/:username" element={<ProfilePage />} />
        <Route path="/tales/:tale_id" element={<ViewTalePage />} />
        <Route path="/" element={<HomePage />} />
        <Route path="/create" element={<CreateTalePage />} />
      </Routes>
    </Router>
  );
}

export default App;
