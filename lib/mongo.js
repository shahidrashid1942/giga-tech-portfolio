import { MongoClient } from 'mongodb';

export async function db() {
  if (!process.env.MONGODB_URI) return null;
  global._mongo ||= new MongoClient(process.env.MONGODB_URI).connect();
  return (await global._mongo).db('portfolio');
}
