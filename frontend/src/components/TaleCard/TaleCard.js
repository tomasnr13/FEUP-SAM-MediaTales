import React from 'react';
import './TaleCard.css';
import { AiFillPlayCircle } from 'react-icons/ai';

function handlePlayClick() {
  // Handle the play click event
}

const TaleCard = ({ tale, username }) => {
    return (
        <div className="card">
            <div className="username">{username}</div>
            <div className="card-body">
                <h3 className="card-title">
                    {tale.title}
                </h3>
                <div className="play-icon-wrapper">
                    <button>
                        <AiFillPlayCircle onClick={handlePlayClick} className="play-icon" />
                    </button>
                </div>
                <p className="card-text">{tale.description}</p>
            </div>
        </div>
    );  
};

export default TaleCard;
