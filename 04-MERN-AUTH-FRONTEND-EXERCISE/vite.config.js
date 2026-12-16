import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Replace the placeholder with the deployed Exercise 3 Render URL.
const backendUrl = 'https://mern-fsd-backend-uxzh.onrender.com';
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': { target: backendUrl, changeOrigin: true, secure: true },
    },
  },
});
