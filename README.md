# SaaS Sales Dashboard

A modern, high-performance sales dashboard built with React, Vite, and Tailwind CSS. Featuring interactive charts, advanced filtering, and AI-powered business insights.

## 🚀 Features
- **Interactive KPIs**: Real-time tracking of Revenue, Orders, Profit, and AOV.
- **Dynamic Charts**: Visual data analysis with Recharts.
- **AI Business Consultant**: Real-time insights from Google Gemini (Alerts, Opportunities, Suggestions).
- **Hybrid Data Layer**: Seamlessly switch between local CSV or live Supabase.

---

## 🛠️ Data & Database Setup
The backend API is configured to read data from a local CSV by default, but it is fully ready to connect to a real database like **Supabase**.

### How to connect to Supabase (Optional):

1. **Create a Supabase Project**: Go to [Supabase](https://supabase.com/) and create a new project.
2. **Create the Table**: In the **SQL Editor**, create the `sales_data` table by running this SQL snippet:
```sql
create table sales_data (
  id bigint primary key generated always as identity,
  date date not null,
  product text not null,
  channel text not null,
  orders integer not null,
  revenue decimal(10, 2) not null,
  cost decimal(10, 2) not null,
  visitors integer not null,
  customers integer not null
);
```
3. **Import Data**: Import your CSV data into this table via the **Supabase Table Editor**:
   - Click the **Table Editor** icon in the left sidebar (looks like a grid/table).
   - Select your `sales_data` table.
   - Click the **Insert** button and select **Import data from CSV**.
   - Drag and drop your `sales_data.csv` file.
   - Click **Import** to finish.
4. **Get Credentials**: Go to **Project Settings -> API** to get your **Project URL** and **Anon Key**.
5. **Configure Credentials**: In your local `.env` file, add your credentials and set the `DATA_SOURCE`:
```text
DATA_SOURCE=supabase
SUPABASE_URL=your_project_url
SUPABASE_ANON_KEY=your_anon_key
```
6. **Restart Server**: Restart your development server (`npm run dev`). The API will now serve data directly from Supabase!

---

## 📦 Getting Started

1. **Install Dependencies**:
```bash
npm install
```

2. **Setup Gemini API Key**:
Open the `.env` file and add your `VITE_GEMINI_API_KEY`. Get a free key at [Google AI Studio](https://aistudio.google.com/app/apikey).

3. **Run the Dashboard**:
```bash
npm run dev
```
*This starts both the React application and the Sales API server.*

## 📄 License
MIT
