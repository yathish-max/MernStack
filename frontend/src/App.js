import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Signup from './pages/Signup';
import Login from './pages/Login';
import OAuthSuccess from './pages/OAuthSuccess';
import Protected from './pages/Protected';

export default function App(){
  return (
    <BrowserRouter>
      <Routes>
        <Route path='/' element={<Signup/>}/>
        <Route path='/login' element={<Login/>}/>
        <Route path='/oauth-success' element={<OAuthSuccess/>}/>
        <Route path='/protected' element={<Protected/>}/>
      </Routes>
    </BrowserRouter>
  );
}
