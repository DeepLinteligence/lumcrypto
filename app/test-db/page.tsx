'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

export default function TestDBPage() {
  const [status, setStatus] = useState('Testing connection...');
  const [users, setUsers] = useState<any[]>([]);
  const [portfolios, setPortfolios] = useState<any[]>([]);
  const [holdings, setHoldings] = useState<any[]>([]);
  const [narratives, setNarratives] = useState<any[]>([]);

  useEffect(() => {
    testConnection();
  }, []);

  async function testConnection() {
    try {
      // Test 1: Users
      const { data: usersData, error: usersError } = await supabase
        .from('users')
        .select('id, email, plan')
        .limit(5);

      if (usersError) throw new Error(`Users error: ${usersError.message}`);
      setUsers(usersData || []);

      // Test 2: Portfolios
      const { data: portfoliosData, error: portfoliosError } = await supabase
        .from('portfolios')
        .select('id, user_id, total_value_usd')
        .limit(5);

      if (portfoliosError) throw new Error(`Portfolios error: ${portfoliosError.message}`);
      setPortfolios(portfoliosData || []);

      // Test 3: Holdings
      const { data: holdingsData, error: holdingsError } = await supabase
        .from('holdings')
        .select('*')
        .limit(10);

      if (holdingsError) throw new Error(`Holdings error: ${holdingsError.message}`);
      setHoldings(holdingsData || []);

      // Test 4: Narratives
      const { data: narrativesData, error: narrativesError } = await supabase
        .from('narratives')
        .select('*')
        .eq('is_active', true);

      if (narrativesError) throw new Error(`Narratives error: ${narrativesError.message}`);
      setNarratives(narrativesData || []);

      setStatus('✅ ALL CONNECTIONS WORKING!');
    } catch (error: any) {
      setStatus(`❌ ERROR: ${error.message}`);
    }
  }

  return (
    <div className="min-h-screen p-8 bg-black text-white">
      <h1 className="text-3xl font-bold mb-8">Database Connection Test</h1>

      <div className="mb-8 p-4 bg-gray-900 rounded">
        <h2 className="text-xl font-bold mb-2">Status</h2>
        <p className="text-2xl">{status}</p>
      </div>

      <div className="space-y-6">
        <div className="p-4 bg-gray-900 rounded">
          <h2 className="text-xl font-bold mb-2">Users ({users.length})</h2>
          <pre className="text-sm overflow-auto">{JSON.stringify(users, null, 2)}</pre>
        </div>

        <div className="p-4 bg-gray-900 rounded">
          <h2 className="text-xl font-bold mb-2">Portfolios ({portfolios.length})</h2>
          <pre className="text-sm overflow-auto">{JSON.stringify(portfolios, null, 2)}</pre>
        </div>

        <div className="p-4 bg-gray-900 rounded">
          <h2 className="text-xl font-bold mb-2">Holdings ({holdings.length})</h2>
          <pre className="text-sm overflow-auto">{JSON.stringify(holdings, null, 2)}</pre>
        </div>

        <div className="p-4 bg-gray-900 rounded">
          <h2 className="text-xl font-bold mb-2">Narratives ({narratives.length})</h2>
          <pre className="text-sm overflow-auto">{JSON.stringify(narratives, null, 2)}</pre>
        </div>
      </div>
    </div>
  );
}
