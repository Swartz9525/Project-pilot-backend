// Load environment variables FIRST
require('dotenv').config();

const express = require('express');
const connectDB = require('./db/connect');
const cors = require('cors');
const authRoutes = require('./routes/authroutes');

const app = express();

// Debug: Verify JWT_SECRET is loaded
console.log('🔑 JWT_SECRET loaded:', process.env.JWT_SECRET ? '✅ Yes' : '❌ No');

app.use(cors());
app.use(express.json());
connectDB();

const PORT = process.env.PORT;
app.get('/', (req, res) => {
    res.send('🚀 ProjectPilot API is running fine...');
});

app.use('/api', authRoutes);

app.listen(PORT, () => {
    console.log(`Server started on port ${PORT}`);
});