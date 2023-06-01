import React, { useContext } from 'react';
import AuthContext from '../context/AuthProvider';
import { useNavigate } from 'react-router-dom'; 
import '../pages/HomePage/HomePage.css';


const LogoutButton = () => {
  const { setAuth } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    setAuth(null);  
    navigate('/login');
  };

  return <button className='btn' onClick={handleLogout}>Logout</button>;
};

export default LogoutButton;