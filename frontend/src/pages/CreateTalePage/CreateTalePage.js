import React, { useEffect, useState, useContext } from 'react';
import axios, { formToJSON } from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import AuthContext from "../../context/AuthProvider";
import PageHeader from '../../components/PageHeader/PageHeader';
import './CreateTalePage.css';

const CreateTalePage = () => {
  const [authUser, setAuthUser] = useState(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [showComponentFields, setShowComponentFields] = useState(false);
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
      } catch (error) {
        console.error(error);
      }
    };

    fetchUser();
  }, [auth]);

  useEffect(() => {
    if (auth === '') {
      navigate('/login');
    }
  }, [auth, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
  
    const requestData = {
      title: title,
      description: description,
      user_id: parseInt(authUser.id),
    };
  
    axios
      .post('http://localhost:5000/create-tale', requestData)
      .then((response) => {
        const taleId = response.data.tale.id;
        console.log(taleId);
        navigate(`/tales/${taleId}`);
      })
      .catch((error) => {
        console.error(error);
      });
  };

  const handleTitleChange = (e) => {
    setTitle(e.target.value);
  };

  const handleDescriptionChange = (e) => {
    setDescription(e.target.value);
  };

  return (
    <>
        <div className='header'>
            {authUser && <PageHeader user={authUser} />}
        </div>
        <Link className='back' to="/">Back to main page</Link>
        
        <div className='input-container'>
            <div className='input'>
                <div className='input-group'>
                    <input
                    className='title-input'
                    maxLength={50}
                    type='text'
                    placeholder='Name your tale'
                    value={title}
                    onChange={handleTitleChange}
                    />
                </div>
                <div className='input-group'>
                    <textarea
                    className='description-input'
                    maxLength={200}
                    placeholder='Enter a description'
                    value={description}
                    onChange={handleDescriptionChange}
                    />
                </div>
            </div>
        </div>

        <div className="button-container">
            <button className="btn">Add Component</button>
            <button className="btn" onClick={handleSubmit}>Post</button>
        </div>
    </>
  );
};

export default CreateTalePage;
