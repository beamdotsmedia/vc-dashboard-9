import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import csv from 'csv-parser';
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Supabase Setup
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

// Only initialize if URL is a valid HTTP/HTTPS string (prevents crash on placeholders)
const isValidUrl = (url) => {
  if (!url || url.includes('your_supabase_url')) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

const supabase = (supabaseUrl && supabaseKey && isValidUrl(supabaseUrl)) 
  ? createClient(supabaseUrl, supabaseKey) 
  : null;

export const getData = async () => {
  const dataSource = process.env.DATA_SOURCE || 'csv';

  if (dataSource === 'supabase' && supabase) {
    console.log('Fetching data from Supabase...');
    const { data, error } = await supabase
      .from('sales_data')
      .select('*')
      .order('date', { ascending: true });

    if (error) {
      console.error('Supabase Error:', error);
      throw error;
    }
    return data;
  } else {
    // Default: CSV Parser
    console.log('Reading data from CSV...');
    const results = [];
    const csvPath = path.resolve(__dirname, '../public/data/sales_data.csv');
    
    return new Promise((resolve, reject) => {
      fs.createReadStream(csvPath)
        .pipe(csv())
        .on('data', (data) => {
          // Type casting for numeric values
          results.push({
            date: data.date,
            product: data.product,
            channel: data.channel,
            orders: parseInt(data.orders),
            revenue: parseFloat(data.revenue),
            cost: parseFloat(data.cost),
            visitors: parseInt(data.visitors),
            customers: parseInt(data.customers)
          });
        })
        .on('end', () => resolve(results))
        .on('error', (err) => reject(err));
    });
  }
};
