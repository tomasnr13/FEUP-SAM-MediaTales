import React from 'react';
import 'bootstrap/dist/css/bootstrap.css';
import '../../fonts/fonts.css';
import './PageHeader.css';

const PageHeader = ({ user }) => {

  return (
    <header className='page-header'>
      <p className='header-text' style={{ fontFamily: 'CustomFont' }}>
        MediaTales
      </p>
      <div className='dropdown'>
        <button className='pic-div' id='pic-div'>
          <img className='pic' src={`http://localhost:5000/profile_pics/${user.picture}`} alt='Profile' />
        </button>
      </div>
    </header>
  );
};

export default PageHeader;
