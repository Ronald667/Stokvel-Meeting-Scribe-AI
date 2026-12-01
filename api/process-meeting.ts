import type { VercelRequest, VercelResponse } from '@vercel/node';
import { handleProcessMeeting } from './_lib/handlers.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const result = await handleProcessMeeting(req.body);
    return res.status(200).json(result);
  } catch (error: any) {
    console.error('Error processing meeting:', error);
    return res.status(500).json({ error: error.message || 'Internal server error during meeting processing.' });
  }
}
