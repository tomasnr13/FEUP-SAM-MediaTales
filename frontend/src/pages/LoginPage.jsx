import React, { useState, useContext, useEffect } from 'react';
import axios, { formToJSON } from 'axios';
import { useNavigate } from 'react-router-dom';
import '../fonts/fonts.css';
import AuthContext from "../context/AuthProvider";
import './LoginPage.css';

function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [success, setSuccess] = useState(false);
  const { auth, setAuth } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    console.log(auth);
  }, [auth]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const userData = new FormData();
    userData.append('username', username);
    userData.append('password', password);
    console.log(formToJSON(userData))


    try {
      const response = await axios.post(`http://localhost:5000/login`, formToJSON(userData), {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      console.log(response.data); // Handle the response from the server
      const userName = response.data.username;
      console.log(userName)
      setAuth(userName);
      console.log(auth);
      setSuccess(true);
      navigate(`/users/${userName}`);
    } catch (error) {
      console.error(error); // Handle any errors
    }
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
            <section>
              <p className='header-text' style={{ fontFamily: 'CustomFont', backgroundColor: '#64C29B' }}>
                MediaTales
              </p>
                <form onSubmit={handleSubmit}>
                    <label>
                    Username:
                    <input
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                    />
                    </label>
                    <br />
                    <label>
                    Password:
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                    </label>
                    <br />
                    <button className='login' type="submit">Login</button>
                </form>
            </section>
        )}
    </div>
  );
};

export default LoginPage;