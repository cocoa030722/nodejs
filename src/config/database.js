const { createClient } = require('@supabase/supabase-js');
const config = require('./index');

let supabase = null;

async function connect() {
  if (supabase) return supabase;

  const { url, serviceRoleKey } = config.supabase;

  if (!url || !serviceRoleKey) {
    throw new Error('SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set in environment variables.');
  }

  supabase = createClient(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  console.log(`[DB] Supabase client initialized (${config.env}) — ${url}`);
  return supabase;
}

function getClient() {
  if (!supabase) throw new Error('Supabase client not initialized. Call connect() first.');
  return supabase;
}

async function disconnect() {
  supabase = null;
  console.log('[DB] Supabase client released');
}

module.exports = { connect, getClient, disconnect };
