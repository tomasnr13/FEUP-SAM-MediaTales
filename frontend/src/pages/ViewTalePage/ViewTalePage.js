import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import AuthContext from "../../context/AuthProvider";
import PageHeader from '../../components/PageHeader/PageHeader';
import './ViewTalePage.css';

const ViewTalePage = () => {
  const [authUser, setAuthUser] = useState(null);
  const [tale, setTale] = useState(null);
  const [components, setComponents] = useState([]);
  const [currentComponentIndex, setCurrentComponentIndex] = useState(0); // Track the current component index
  const location = useLocation();
  const tale_id = location.pathname.split('/tales/')[1];
  const { auth, setAuth } = useContext(AuthContext);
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
        const [authResponse, taleResponse, taleComponentsResponse] = await Promise.all([
          axios.get(`http://localhost:5000/users/${auth}`),
          axios.get(`http://localhost:5000/tales/${tale_id}`),
          axios.get(`http://localhost:5000/tales/${tale_id}/tale-components`)
        ]);
        console.log(taleComponentsResponse.data);
        setAuthUser(authResponse.data);
        setTale(taleResponse.data);
        setComponents(taleComponentsResponse.data);
      } catch (error) {
        console.error(error);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    if (auth === '') {
      navigate('/login');
    }
  }, [auth, navigate]);

  const handleNext = () => {
    setCurrentComponentIndex(prevIndex => prevIndex + 1);
  };

  const handlePrevious = () => {
    setCurrentComponentIndex(prevIndex => prevIndex - 1);
  };

  if (!tale) {
    return <div>This tale does not exist!</div>;
  }

  // Get the current tale component
  const currentComponent = components[currentComponentIndex];
  console.log(currentComponent)

  return (
    <>
      <div className='header'>
        <PageHeader user={authUser} />
      </div>
      <Link className='back' to="/">Back to main page</Link>
      {currentComponent && (
        <div className='component-container'>
          <h1>{currentComponent.title}</h1>
          {currentComponent.file && (
            <img
                src={`http://localhost:5000/tale_files/${currentComponent.file}`}
                alt="File"
                style={{ width: '400px', height: '500px' }}
            />
          )}
          <p>{currentComponent.description}</p>
        </div>
      )}
      {components.length > 1 && (
        <div className='navigation'>
          {currentComponentIndex > 0 && (
            <button className='btn' onClick={handlePrevious}>Previous</button>
          )}
          {currentComponentIndex < components.length - 1 && (
            <button className='btn' onClick={handleNext}>Next</button>
          )}
        </div>
      )}
    </>
  );
};

export default ViewTalePage;
