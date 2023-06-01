import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import AuthContext from "../../context/AuthProvider";
import PageHeader from '../../components/PageHeader/PageHeader';
import TaleCard from '../../components/TaleCard/TaleCard';
import './HomePage.css';

const HomePage = () => {
  const [authUser, setAuthUser] = useState(null);
  const [followees, setFollowees] = useState([]);
  const [tales, setTales] = useState([]);
  const { auth, setAuth } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    const storedAuth = localStorage.getItem('auth');
    if (storedAuth) {
      setAuth(storedAuth);
    }
  }, []);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await axios.get(`http://localhost:5000/users/${auth}`);
        setAuthUser(response.data);
        const userId = response.data.id;
        const followeesResponse = await axios.get(`http://localhost:5000/users/${userId}/followees`);
        setFollowees(followeesResponse.data.followees.map(followee => followee.id));
      } catch (error) {
        setAuth('');
        console.error(error);
      }
    };

    fetchUser();
  }, [auth]);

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

  useEffect(() => {
    if (auth === '') {
      navigate('/login');
    }
  }, [auth, navigate]);

  return (
    <>
      <div className='header'>
        {authUser && <PageHeader user={authUser} />}
      </div>
      <div className='create'>
        <button className='btn ' onClick={() => navigate('/create')}>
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
