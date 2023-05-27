import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import ProfilePage from './pages/ProfilePage/ProfilePage';

const App = () => {
  return (
    <Router>
      <Routes>
        <Route path="/users/:username" element={<ProfilePage />} />
      </Routes>
    </Router>
  );
};

export default App;
