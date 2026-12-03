const mongoose = require('mongoose');
let cached = global.mongoose;
if (!cached) cached = global.mongoose = { conn: null, promise: null };
module.exports = async function connectDB() {
  if (cached.conn) return cached.conn;
  const uri = process.env.MONGO_URI || process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGO_URI or MONGODB_URI is required');
  if (!cached.promise) cached.promise = mongoose.connect(uri).then((m) => m);
  try { cached.conn = await cached.promise; return cached.conn; } catch (e) { cached.promise = null; throw e; }
};
