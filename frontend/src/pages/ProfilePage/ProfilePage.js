import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useLocation } from 'react-router-dom';
import PageHeader from '../../components/PageHeader/PageHeader';
import './ProfilePage.css';

const ProfilePage = () => {
  const [user, setUser] = useState(null);
  const location = useLocation();
  const username = location.pathname.split('/users/')[1];

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await axios.get(`http://localhost:5000/users/${username}`);
        setUser(response.data);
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
      <PageHeader user={user} />
      <img src={`http://localhost:5000/profile_pics/${user.picture}`} alt="Profile"></img>
      <h1>{user.username}</h1>
      <h2>{user.bio}</h2>
    </div>
  );
};

export default ProfilePage;
