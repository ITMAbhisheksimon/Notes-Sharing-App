import axios from 'axios';
const api = axios.create({ baseURL: process.env.EXPO_PUBLIC_API_URL + '/api', timeout: 10000 });
export const errorText = e => e.response?.data?.message || 'Cannot reach the server. Check that the backend is running and the API address is correct.';
export default api;
