import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The backend CORS config only allows http://localhost:3000, so we pin the dev
// server to port 3000. `strictPort` makes Vite fail loudly instead of silently
// picking a different port (which would then be blocked by CORS).
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    strictPort: true,
  },
});
