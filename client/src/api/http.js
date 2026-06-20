import axios from 'axios';

const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
  timeout: 15000,
});

http.interceptors.response.use(
  (res) => res.data,
  (err) => {
    const msg =
      err.response?.data?.errors?.join(' ') ||
      (!err.response ? 'Could not reach the server. Is the backend running?' : 'Something went wrong.');
    return Promise.reject(new Error(msg));
  }
);

export default http;
