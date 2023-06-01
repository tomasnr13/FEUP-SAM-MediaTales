import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import { useLocation, useNavigate } from 'react-router-dom';
import AuthContext from "../../context/AuthProvider";
import PageHeader from '../../components/PageHeader/PageHeader';
import TaleCard from '../../components/TaleCard/TaleCard';
import './ProfilePage.css';

const ProfilePage = () => {
  const [user, setUser] = useState(null);
  const [authUser, setAuthUser] = useState(null);
  const [tales, setTales] = useState([]);
  const location = useLocation();
  const username = location.pathname.split('/users/')[1];
  const [isFollowed, setIsFollowed] = useState(false);
  const { auth, setAuth } = useContext(AuthContext);
  const [ nfollowees, setNfollowees ] = useState(0);
  const [ nfollowers, setNfollowers ] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const storedAuth = localStorage.getItem('auth');
    if (storedAuth) {
      setAuth(storedAuth);
    }
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [authResponse, userResponse] = await Promise.all([
          axios.get(`http://localhost:5000/users/${auth}`),
          axios.get(`http://localhost:5000/users/${username}`)
        ]);
        setAuthUser(authResponse.data);
        setUser(userResponse.data);
        const userId = userResponse.data.id;
        const authUserId = authResponse.data.id;
        const followeesResponse = await axios.get(`http://localhost:5000/users/${authUserId}/followees`);
        const talesResponse = await axios.get(`http://localhost:5000/users/${userId}/tales`);
        setTales(talesResponse.data);
        
        const followees = followeesResponse.data.followees;
        setIsFollowed(followees.some((followee) => followee.id === userId));
        console.log(followees[0])
        setNfollowees(followees.length);
        setNfollowers(followees.length);
      } catch (error) {
        console.error(error);
      }
    };

    fetchData();
  }, [auth, username]);

  useEffect(() => {
    if (auth === '') {
      navigate('/login');
    }
  }, [auth, navigate]);

  if (!user) {
    return <div>This user does not exist!</div>;
  }

  const handleFollow = async () => {
    try {
      const [authUserResponse, userProfileResponse] = await Promise.all([
        axios.get(`http://localhost:5000/user-id/${auth}`),
        axios.get(`http://localhost:5000/user-id/${username}`)
      ]);
      const authUserId = authUserResponse.data.user_id;
      const userProfileId = userProfileResponse.data.user_id;
  
      const followeesResponse = await axios.get(`http://localhost:5000/users/${authUserId}/followees`);
      const followees = followeesResponse.data.followees;
  
      if (followees.some((followee) => followee.id === userProfileId)) {
        // Unfollow the user
        await axios.delete(`http://localhost:5000/users/${authUserId}/follow/${userProfileId}`);
        setIsFollowed(false);
        console.log('User unfollowed successfully');
      } else {
        // Follow the user
        await axios.post(`http://localhost:5000/users/${authUserId}/follow/${userProfileId}`);
        setIsFollowed(true);
        console.log('User followed successfully');
      }
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div>
      <div className='header'>
        <PageHeader user={authUser} />
      </div>
      <div className='profile-page'>
        <div className="profile-info">
          <div>
            <img className="profile-pic" src={`http://localhost:5000/profile_pics/${user.picture}`} alt="Profile" />
          </div>
          <div className="attribute" id="username">
            <p>{user.username}</p>
          </div>
          <div className="attribute" id="bio">
            <p>{user.bio}</p>
          </div>
          {username !== auth ? (
            <button className='attribute' id='follow' onClick={handleFollow}>
              {isFollowed ? 'Unfollow' : 'Follow'}
            </button>
          ) : (
            <div>
              <div className="attribute" id="followers">
                <p>Followers: {nfollowees}</p>
                <p>Following: {nfollowers}</p>
              </div>
            </div>
          )}
        </div>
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