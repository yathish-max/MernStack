import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { API_BASE } from '../config';

export default function Protected(){
  const [data, setData] = useState(null);
  useEffect(()=>{
    const token = localStorage.getItem('token');
    if(!token) {
      window.location = '/login';
      return;
    }
    axios.get(API_BASE + '/user/protected-data', { headers: { Authorization: 'Bearer ' + token } })
      .then(res => setData(res.data))
      .catch(err => {
        alert('Auth failed');
        localStorage.removeItem('token');
        window.location = '/login';
      });
  }, []);
  return <div style={{padding:20}}>
    <h3>Protected Page</h3>
    <pre>{JSON.stringify(data, null, 2)}</pre>
    <button onClick={()=>{ localStorage.removeItem('token'); window.location = '/login'; }}>Logout</button>
  </div>;
}
