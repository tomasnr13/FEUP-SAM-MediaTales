import React from 'react';
import { useNavigate } from 'react-router-dom'; 
import 'bootstrap/dist/css/bootstrap.css';
import '../../fonts/fonts.css';
import './PageHeader.css';
import LogoutButton from '../LogoutButton';

const PageHeader = ({ user }) => {
  const navigate = useNavigate();

  const handlePicClick = () => {
    const path = `/users/${user.username}`;
    navigate(path); 
  };

  const handleLogoClick = () => {
    const path = `/`;
    navigate(path);
  };

  return (
    <header className='page-header'>
      <button className='header-text' style={{ fontFamily: 'CustomFont' }} onClick={handleLogoClick}>
        MediaTales
      </button>
      <LogoutButton/>
      <div className='dropdown'>
        <button className='pic-div' id='pic-div' onClick={handlePicClick}>
          <img className='pic' src={`http://localhost:5000/profile_pics/${user.picture}`} alt='Profile' />
        </button>
      </div>
    </header>
  );
};

export default PageHeader;
