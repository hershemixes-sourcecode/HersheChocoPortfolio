import type { IncomingMessage, ServerResponse } from 'node:http';
import { handleSiteMedia } from '../server/siteMediaHandler.js';

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse,
): Promise<void> {
  await handleSiteMedia(req, res);
}
