import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useLocation } from 'react-router-dom';
import PageHeader from '../../components/PageHeader/PageHeader';
import TaleCard from '../../components/TaleCard/TaleCard'; // Import the TaleCard component
import './ProfilePage.css';

const ProfilePage = () => {
  const [user, setUser] = useState(null);
  const [tales, setTales] = useState([]);
  const location = useLocation();
  const username = location.pathname.split('/users/')[1];

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await axios.get(`http://localhost:5000/users/${username}`);
        setUser(response.data);
        const userId = response.data.id;
        const talesResponse = await axios.get(`http://localhost:5000/users/${userId}/tales`);
        setTales(talesResponse.data);
      } catch (error) {
        console.error(error);
      }
    };

    fetchUser();
  }, [username]);

  if (!user) {
    return <div>Loading...</div>;
  }

  return (
    <div>
      <div>
        <PageHeader user={user} />
        <div className="profile-info">
          <div className="attribute">
            <img className="profile-pic" src={`http://localhost:5000/profile_pics/${user.picture}`} alt="Profile" />
          </div>
          <div className="attribute" id="username">
            <h1>{user.username}</h1>
          </div>
          <div className="attribute" id="bio">
            <h2>{user.bio}</h2>
          </div>
        </div>
      </div>
        
      <div>
        <div className="tales-container">
          {tales.map((tale) => (
            <TaleCard key={tale.id} tale={tale} username={user.username} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
