import React, { useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';

export default function OAuthSuccess(){
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  useEffect(()=> {
    const token = searchParams.get('token');
    if(token) {
      localStorage.setItem('token', token);
      alert('OAuth login successful');
      navigate('/protected');
    } else {
      alert('No token found');
      navigate('/');
    }
  }, []);
  return <div>Processing...</div>;
}
