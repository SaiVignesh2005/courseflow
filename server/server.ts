const dotenv = require('dotenv');
const connectDB = require('./src/config/db');
const { createApp, createServerWithSocket } = require('./src/app');

dotenv.config();
connectDB();

const app = createApp();
const { server } = createServerWithSocket(app);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

module.exports = { createApp, createServerWithSocket };
