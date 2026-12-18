import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import { handleSendBooking } from './server/sendBookingHandler.ts';

function bookingApiPlugin(resendApiKey: string): Plugin {
  const register = (
    middlewares: {
      use: (
        path: string,
        fn: (
          req: import('node:http').IncomingMessage,
          res: import('node:http').ServerResponse,
        ) => void,
      ) => void;
    },
  ) => {
    middlewares.use('/api/send-booking', (req, res) => {
      void handleSendBooking(req, res, resendApiKey);
    });
  };

  return {
    name: 'booking-resend-api',
    configureServer(server) {
      register(server.middlewares);
    },
    configurePreviewServer(server) {
      register(server.middlewares);
    },
  };
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const resendApiKey = env.RESEND_API_KEY || process.env.RESEND_API_KEY || '';

  return {
    plugins: [react(), bookingApiPlugin(resendApiKey)],
  };
});
