import React, { useState, useContext, useEffect } from 'react';
import axios, { formToJSON } from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import '../fonts/fonts.css';
import './RegisterPage.css';
import AuthContext from "../context/AuthProvider";

function RegisterPage() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [bio, setBio] = useState('');
  const [picture, setPicture] = useState(null);
  const [success, setSuccess] = useState(false);
  const { auth, setAuth } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (success) {
      navigate(`/users/${auth}`);
    }
  }, [success, auth, navigate]);

  useEffect(() => {
    console.log(auth);
  }, [auth]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append('username', username);
    formData.append('email', email);
    formData.append('password', password);
    formData.append('bio', bio);
    formData.append('picture', "C:/Users/Vasco/Downloads/cover3.jpg");

    try {
      console.log(formToJSON(formData))
      const response = await axios.post(`http://localhost:5000/register`, formToJSON(formData), {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      console.log(response.data); // Handle the response from the server
      const userName = response.data.user.username;
      console.log(userName)
      setAuth(userName);
      setSuccess(true);
    } catch (error) {
      console.error(error); // Handle any errors
    }
  };

  const handlePictureChange = (e) => {
    const file = e.target.files[0];
    setPicture(file);
  };

  return (
    <div className="container">
      {success ? (
        <section>
          <h1>You are logged in!</h1>
          <br />
          <p>
            <a>Go to Home</a>
          </p>
        </section>
      ) : (
        <section className='form-section'>
          <p className='header-text' style={{ fontFamily: 'CustomFont', backgroundColor: '#64C29B' }}>
            MediaTales
          </p>
          <form className='form' onSubmit={handleSubmit}>
            <label>
              Username:
              <input
                type="text"
                value={username}
                maxLength={50}
                onChange={(e) => setUsername(e.target.value)}
              />
            </label>
            <br />
            <label>
              Email:
              <input
                type="email"
                value={email}
                maxLength={50}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <br />
            <label>
              Password:
              <input
                type="password"
                value={password}
                minLength={8}
                maxLength={32}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>
            <br />
            <label>
              Bio:
              <textarea
                value={bio}
                minLength={10}
                maxLength={200}
                onChange={(e) => setBio(e.target.value)}
              ></textarea>
            </label>
            <br />
            <label>
              Profile Picture:
              <input
                type="file"
                accept="image/*"
                onChange={handlePictureChange}
              />
            </label>
            <br />
            <button className='register' type="submit">Register</button>
          </form>
          <br />
          <Link to="/login">Already have an account?</Link>
        </section>
      )}
    </div>
  );
}

export default RegisterPage;
