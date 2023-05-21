import React from 'react';
import '../../fonts/fonts.css';
import './PageHeader.css';

const PageHeader = ({ user }) => {
  return (
    <header className='page-header'>
        <p className='header-text' style={{ fontFamily: 'CustomFont' }}>MediaTales</p>
        <div className='pic-div'>
            <img className='pic' src={`http://localhost:5000/profile_pics/${user.picture}`} alt="Profile"/>
        </div>
    </header>
  );
};

export default PageHeader;
