import type { IncomingMessage, ServerResponse } from 'node:http';
import { handleAdminUpload } from '../server/adminUploadHandler.js';

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse,
): Promise<void> {
  await handleAdminUpload(req, res);
}
