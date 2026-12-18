const { PORT, NODE_ENV, MONGO_URI } = require('./config/env');
const { connectDB } = require('./config/db');
const app = require('./app');

(async () => {
  try {
    await connectDB(MONGO_URI);
    if (process.env.SEED_ON_START === 'true') await require('./scripts/seed').seed();
    app.listen(PORT, () => console.log(`LearnHub API running in ${NODE_ENV} mode on http://localhost:${PORT}`));
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
})();
