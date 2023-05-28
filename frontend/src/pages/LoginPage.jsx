import React, { useState, useContext } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import AuthContext from "../context/AuthProvider";

function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [success, setSuccess] = useState(false);
  const { auth, setAuth } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    const userData = {
      username,
      password
    };

    try {
      const response = await axios.post('/login', userData);
      console.log(response.data); // Handle the response from the server
      const userID = response.data.user.id;
      console.log(userID)
      setAuth(userID);
      console.log(auth);
      setSuccess(true);
      navigate('/');
    } catch (error) {
      console.error(error); // Handle any errors
    }
  };

  return (
    <>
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
                <h2>Register</h2>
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
                    <button type="submit">Login</button>
                </form>
            </section>
        )}
    </>
  );
};

export default LoginPage;