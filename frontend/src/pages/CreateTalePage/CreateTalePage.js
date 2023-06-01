import React, { useEffect, useState, useContext } from 'react';
import Modal from 'react-modal';
import axios, { formToJSON } from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import AuthContext from "../../context/AuthProvider";
import PageHeader from '../../components/PageHeader/PageHeader';
import './CreateTalePage.css';

const CreateTalePage = () => {
  const [authUser, setAuthUser] = useState(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [taleComponents, setTaleComponents] = useState([]);
  const { auth, setAuth } = useContext(AuthContext);
  const navigate = useNavigate();
  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [componentTitle, setComponentTitle] = useState('');
  const [componentDescription, setComponentDescription] = useState('');
  const [componentImage, setComponentImage] = useState(null);

  const openModal = () => {
    setModalIsOpen(true);
  };

  const closeModal = () => {
    setModalIsOpen(false);
    setComponentTitle('');
    setComponentDescription('');
    setComponentImage(null);
  };

  const handleComponentTitleChange = (e) => {
    setComponentTitle(e.target.value);
  };

  const handleComponentDescriptionChange = (e) => {
    setComponentDescription(e.target.value);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    setComponentImage(file);
  };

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

  const handleSubmitModal = (e) => {
    e.preventDefault();
    
    // Create a new tale component object
    const newComponent = {
      title: componentTitle,
      description: componentDescription,
      file: componentImage,
    };
  
    // Add the new component to the taleComponents state
    setTaleComponents([...taleComponents, newComponent]);

    setComponentTitle('');
    setComponentDescription('');
    setComponentImage(null);
  
    // Close the modal
    closeModal();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
  
    const taleData = {
      title: title,
      description: description,
      user_id: parseInt(authUser.id),
    };
  
    try {
      // Create the tale
      const taleResponse = await axios.post('http://localhost:5000/create-tale', taleData);
      const taleId = taleResponse.data.tale.id;
  
      // Create the tale components
      const createComponentPromises = taleComponents.map((component) => {
        const formData = new FormData();
        formData.append('title', component.title);
        formData.append('description', component.description);
        formData.append('tale_id', parseInt(taleId));
        formData.append('file', component.file);

        console.log(formData)
  
        return axios.post('http://localhost:5000/create-tale-component', formData);
      });
  
      // Execute all the promises simultaneously
      const componentResponses = await Promise.all(createComponentPromises);
      console.log(componentResponses);
  
      // Navigate to the newly created tale
      navigate(`/tales/${taleId}`);
    } catch (error) {
      console.error(error);
    }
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
            <button className="btn" onClick={openModal}>Add Component</button>
            <button className="btn" onClick={handleSubmit}>Post</button>
        </div>

        <Modal
      isOpen={modalIsOpen}
      onRequestClose={closeModal}
      contentLabel="Add Component Modal"
      className='modal'
    >
      <form onSubmit={handleSubmitModal}>
        <div className='input-group'>
          <input
            className='title-input'
            maxLength={50}
            type='text'
            placeholder='Component Title'
            value={componentTitle}
            onChange={handleComponentTitleChange}
          />
        </div>
        <div className='input-group'>
          <textarea
            className='description-input'
            maxLength={200}
            placeholder='Component Description'
            value={componentDescription}
            onChange={handleComponentDescriptionChange}
          />
        </div>
        <div className='input-group'>
          <input
            type="file"
            accept="image/*"
            onChange={handleImageChange}
          />
        </div>
        <button type="submit">Add</button>
        <button type="button" onClick={closeModal}>Cancel</button>
      </form>
    </Modal>
    </>
  );
};

export default CreateTalePage;
