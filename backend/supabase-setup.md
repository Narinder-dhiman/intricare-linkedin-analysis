# ⚡ Supabase Backend Setup Guide

This guide explains how to connect this React application to a Supabase PostgreSQL backend.

## 🛠️ Step 1: Create a Supabase Project
1. Go to [Supabase](https://supabase.com) and sign in.
2. Click **New Project** and select your organization.
3. Choose a project name (e.g. `intricare-campaign-manager`), enter a secure database password, and choose your nearest region.
4. Click **Create new project** and wait a few minutes for it to provision.

## 📂 Step 2: Initialize Database Tables & Seed Data
1. Once your project is ready, navigate to the **SQL Editor** from the left sidebar of the Supabase dashboard.
2. Click **New Query** to open a blank SQL sheet.
3. Open the local file [schema.sql](file:///c:/Users/Acer/Documents/intricare-frontend-task/backend/schema.sql) in your code editor.
4. Copy the entire SQL content and paste it into the Supabase SQL editor.
5. Click **Run** at the bottom right.
6. Verification: Go to the **Table Editor** icon on the left sidebar. You should see four tables populated with mockup records:
   - `campaigns`
   - `audiences`
   - `field_mappings`
   - `uploaded_files`

## ⚙️ Step 3: Install Frontend Dependencies
Run the following command in the project root to install the Supabase client SDK:
```bash
npm install @supabase/supabase-js
```

## 📝 Step 4: Configure Environment Variables
1. Create a `.env` file at the root of the project:
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-public-key-here
   ```
2. Retrieve these values from your Supabase Dashboard:
   - Go to **Project Settings** (gear icon at the bottom left) -> **API**.
   - Copy the **Project URL** and paste it as `VITE_SUPABASE_URL`.
   - Copy the **anon public API Key** and paste it as `VITE_SUPABASE_ANON_KEY`.

## 🧬 Step 5: Connect Database to Frontend (Client Setup)
A template client is created at `src/utils/supabaseClient.ts`. Simply copy the following code or verify it exists:

```typescript
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    'Supabase environment variables VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY are missing. Falling back to mock data.'
  );
}

export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-key'
);
```

## 📊 Example: Fetching Data in Pages
Use standard query blocks to replace local sample data:
```typescript
import { useEffect, useState } from 'react';
import { supabase } from '../../utils/supabaseClient';

// Inside your component:
const [campaigns, setCampaigns] = useState([]);

useEffect(() => {
  async function fetchCampaigns() {
    const { data, error } = await supabase
      .from('campaigns')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (data) setCampaigns(data);
  }
  fetchCampaigns();
}, []);
```
