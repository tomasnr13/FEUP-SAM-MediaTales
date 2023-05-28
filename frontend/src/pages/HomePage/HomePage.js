import React, { useEffect, useState } from 'react';
import axios from 'axios';
import PageHeader from '../../components/PageHeader/PageHeader';
import TaleCard from '../../components/TaleCard/TaleCard';
import './HomePage.css';

const HomePage = () => {
  const [user, setUser] = useState(null);
  const [followees, setFollowees] = useState([]);
  const [tales, setTales] = useState([]);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await axios.get(`http://localhost:5000/users/1`);
        setUser(response.data);
        const followeesResponse = await axios.get(`http://localhost:5000/users/1/followees`);
        setFollowees(followeesResponse.data.followees.map(followee => followee.id));
      } catch (error) {
        console.error(error);
      }
    };

    fetchUser();
  }, []);

  useEffect(() => {
    const fetchTales = async () => {
      try {
        const talePromises = followees.map(async (followeeId) => {
          const followeeResponse = await axios.get(`http://localhost:5000/users/${followeeId}`);
          const followeeUsername = followeeResponse.data.username;
          const talesResponse = await axios.get(`http://localhost:5000/users/${followeeId}/tales`);
          const talesData = talesResponse.data.map(tale => ({
            ...tale,
            username: followeeUsername
          }));
          return talesData;
        });
        const taleResponses = await Promise.all(talePromises);
        const taleData = taleResponses.flat();
        setTales(taleData.reverse());
      } catch (error) {
        console.error(error);
      }
    };

    if (followees.length > 0) {
      fetchTales();
    }
  }, [followees]);

  console.log(tales);

  return (
    <>
      <div className='header'>
        {user && <PageHeader user={user} />}
      </div>
      <div className='create'>
        <button className='btn '>
          <span className='me-2'>+</span> Create Story
        </button>
      </div>
      <div className='tale-container'>
        {tales.map(tale => (
          <TaleCard key={tale.id} tale={tale} username={tale.username} />
        ))}
      </div>
    </>
  );
};

export default HomePage;
