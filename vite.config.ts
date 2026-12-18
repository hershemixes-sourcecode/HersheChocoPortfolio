import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import { handleSendBooking } from './server/sendBookingHandler.ts';
import { handleAdminAuth } from './server/adminAuth.ts';
import { handleSiteMedia } from './server/siteMediaHandler.ts';
import { handleAdminUpload } from './server/adminUploadHandler.ts';

interface ServerEnv {
  resendApiKey: string;
  adminUser: string;
  adminPass: string;
  sessionSecret: string;
  blobReadWriteToken: string;
}

function portfolioApiPlugin(env: ServerEnv): Plugin {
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
      void handleSendBooking(req, res, env.resendApiKey);
    });
    middlewares.use('/api/admin-auth', (req, res) => {
      void handleAdminAuth(req, res, env);
    });
    middlewares.use('/api/site-media', (req, res) => {
      void handleSiteMedia(req, res, env);
    });
    middlewares.use('/api/admin-upload', (req, res) => {
      void handleAdminUpload(req, res, env);
    });
  };

  return {
    name: 'portfolio-api',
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

  return {
    plugins: [
      react(),
      portfolioApiPlugin({
        resendApiKey: env.RESEND_API_KEY || process.env.RESEND_API_KEY || '',
        adminUser: env.ADMIN_USER || process.env.ADMIN_USER || 'hershe',
        adminPass: env.ADMIN_PASS || process.env.ADMIN_PASS || '',
        sessionSecret:
          env.ADMIN_SESSION_SECRET || process.env.ADMIN_SESSION_SECRET || '',
        blobReadWriteToken:
          env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_READ_WRITE_TOKEN || '',
      }),
    ],
  };
});
