import api from './api';
export const authService = { login:(d)=>api.post('/auth/login',d), register:(d)=>api.post('/auth/register',d), getMe:()=>api.get('/auth/me') };