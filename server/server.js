import express from 'express';
import cors from 'cors';
import { getData } from './dataLayer.js';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.VITE_PORT || 5001;

app.use(cors());
app.use(express.json());

// API Endpoint
app.get('/api/sales', async (req, res) => {
  try {
    const data = await getData();
    res.json(data);
  } catch (error) {
    console.error('API Error:', error);
    res.status(500).json({ error: 'Failed to fetch sales data' });
  }
});

// Start Server
app.listen(PORT, () => {
    console.log(`-------------------------------------------`);
    console.log(`🚀 Sales API Server running at: http://localhost:${PORT}`);
    console.log(`📊 Mode: ${process.env.DATA_SOURCE || 'csv'}`);
    console.log(`-------------------------------------------`);
});
