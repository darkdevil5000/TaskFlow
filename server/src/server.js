const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../api/.env') });

const app = require('./app');
const connectDB = require('./config/db');
const PORT = process.env.PORT || 5000;

if (require.main === module) {
  connectDB()
    .then(() => app.listen(PORT, () => console.log(`TaskFlow API listening on ${PORT}`)))
    .catch((err) => {
      console.error('Database connection failed:', err.message);
      process.exit(1);
    });
} else {
  module.exports = app;
}
