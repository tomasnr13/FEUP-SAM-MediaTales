import React, { useState, useEffect, useContext } from 'react';
import AuthContext from "../context/AuthProvider";

function UserPage() {
  const [data, setData] = useState(null);
  const auth = useContext(AuthContext);

  useEffect(() => {
    console.log(auth)
    fetch("http://localhost:5000/users/"+auth.auth)
      .then(res => {
        if (res.status === 404) {
          throw new Error('User not found');
        }
        return res.json();
      })
      .then(data => {
        setData(data);
        console.log(data);
      })
      .catch(error => {
        console.error(error);
      });
  }, []);

  return (
    <div>
      {data ? (
        <div>
          <p>ID: {data.id}</p>
          <p>Username: {data.username}</p>
          <p>Email: {data.email}</p>
          <p>Password: {data.password}</p>
          <p>Picture: {data.picture}</p>
          <p>Bio: {data.bio}</p>
        </div>
      ) : (
        <p>User not found</p>
      )}
    </div>
  )}

export default UserPage;
