import React from 'react';
import { useNavigate } from 'react-router-dom'; 
import './TaleCard.css';
import { AiFillPlayCircle } from 'react-icons/ai';

const TaleCard = ({ tale, username }) => {
  const navigate = useNavigate(); 

  const handleUsernameClick = () => {
    const path = `/users/${username}`;
    navigate(path); 
  };

  const handlePlayClick = () => {
    const path = `/tales/${tale.id}`;
    navigate(path); 
  }

  return (
    <div className="card">
      <button className="username" onClick={handleUsernameClick}>
        {username}
      </button>
      <div className="card-body">
        <h3 className="card-title">{tale.title}</h3>
        <div className="play-icon-wrapper">
          <button>
            <AiFillPlayCircle className="play-icon" onClick={handlePlayClick} />
          </button>
        </div>
        <p className="card-text">{tale.description}</p>
      </div>
    </div>
  );
};

export default TaleCard;
