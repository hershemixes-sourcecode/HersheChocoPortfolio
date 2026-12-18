import type { IncomingMessage, ServerResponse } from 'node:http';
import { handleSendBooking } from '../server/sendBookingHandler.js';

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse,
): Promise<void> {
  await handleSendBooking(req, res);
}
