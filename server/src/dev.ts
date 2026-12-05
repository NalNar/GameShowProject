import 'dotenv/config';
import app from './index.js';
import { connectDatabase } from './database.js';

const port = Number(process.env.PORT || 4000);

try {
  await connectDatabase();
  app.listen(port, () => console.log(`Office Life API listening on :${port}`));
} catch (error) {
  console.error('Could not connect to MongoDB. Check MONGODB_URI in server/.env.');
  console.error(error instanceof Error ? error.message : 'Unknown database error');
  process.exit(1);
}
