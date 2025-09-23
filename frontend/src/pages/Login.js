import React from 'react';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import { API_BASE } from '../config';
import { useNavigate } from 'react-router-dom';

export default function Login(){
  const { register, handleSubmit, formState: { errors, isValid } } = useForm({ mode: 'onChange' });
  const navigate = useNavigate();

  const onSubmit = async (data) => {
    try {
      const res = await axios.post(API_BASE + '/auth/login', { identifier: data.identifier, password: data.password });
      localStorage.setItem('token', res.data.token);
      alert('Login success');
      navigate('/protected');
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    }
  };

  return (
    <div style={{padding:20}}>
      <h2>Login</h2>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div><input placeholder='Email or Phone' {...register('identifier', {required:true})}/>{errors.identifier && 'Required'}</div>
        <div><input type='password' placeholder='Password' {...register('password', {required:true})}/>{errors.password && 'Required'}</div>
        <div><button disabled={!isValid}>Login</button></div>
      </form>
      <div style={{marginTop:20}}>
        <a href={API_BASE.replace('/api','') + '/api/auth/google'}>Login with Google</a><br/>
        <a href={API_BASE.replace('/api','') + '/api/auth/linkedin'}>Login with LinkedIn</a><br/>
        <a href='/'>Signup</a>
      </div>
    </div>
  );
}
