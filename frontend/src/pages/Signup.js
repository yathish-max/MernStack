import React from 'react';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import { API_BASE } from '../config';

export default function Signup(){
  const { register, handleSubmit, watch, formState: { errors, isValid } } = useForm({ mode: 'onChange' });

  const onSubmit = async (data) => {
    try {
      const form = new FormData();
      for (const key in data) {
        if (key === 'interests') {
          form.append('interests', JSON.stringify(data[key]));
        } else {
          form.append(key, data[key]);
        }
      }
      if (data.profileImage && data.profileImage[0]) form.append('profileImage', data.profileImage[0]);
      const res = await axios.post(API_BASE + '/auth/signup', form);
      alert('Signup success. Token:' + res.data.token);
      localStorage.setItem('token', res.data.token);
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    }
  };

  return (
    <div style={{padding:20}}>
      <h2>Signup</h2>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div><input placeholder='Full name' {...register('fullName', {required:true})}/>{errors.fullName && 'Required'}</div>
        <div><input placeholder='Email' {...register('email', {required:false, pattern:/^\S+@\S+$/i})}/>{errors.email && 'Invalid'}</div>
        <div><input placeholder='Phone' {...register('phone')}/></div>
        <div><input placeholder='Password' type='password' {...register('password', {required:true, minLength:6})}/>{errors.password && 'Min 6'}</div>
        <div><input type='file' {...register('profileImage')}/></div>
        <div>
          <select {...register('country', {required:true})}>
            <option value=''>Select country</option>
            <option value='India'>India</option>
            <option value='USA'>USA</option>
          </select>
        </div>
        <div><input placeholder='State' {...register('state')}/></div>
        <div><input placeholder='City' {...register('city')}/></div>
        <div><input type='date' {...register('dob')}/></div>
        <div>
          <label>Interests (ctrl/cmd+click)</label>
          <select multiple {...register('interests')}>
            <option value='coding'>Coding</option>
            <option value='music'>Music</option>
            <option value='sports'>Sports</option>
          </select>
        </div>
        <div>
          <label>
            <input type='checkbox' {...register('termsAccepted', {required:true})}/> I accept terms and conditions
          </label>
        </div>
        <div>
          <button type='submit' disabled={!isValid}>Signup</button>
        </div>
      </form>

      <div style={{marginTop:20}}>
        <a href={API_BASE.replace('/api','') + '/api/auth/google'}>Sign up with Google</a><br/>
        <a href={API_BASE.replace('/api','') + '/api/auth/linkedin'}>Sign up with LinkedIn</a><br/>
        <a href='/login'>Already have account? Login</a>
      </div>
    </div>
  );
}
