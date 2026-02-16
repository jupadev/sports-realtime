import { useState, useEffect } from 'react';
import { matchAPI } from '../services/api';

export function useMatches(filters = {}) {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadMatches();
  }, [filters.status, filters.sport]);

  const loadMatches = async () => {
    try {
      setLoading(true);
      const response = await matchAPI.getAll(filters);
      setMatches(response.data.data);
      setError(null);
    } catch (err) {
      setError(err.message);
      console.error('Failed to load matches:', err);
    } finally {
      setLoading(false);
    }
  };

  const refreshMatches = () => {
    loadMatches();
  };

  return { matches, loading, error, refreshMatches };
}

export function useLiveMatches() {
  return useMatches({ status: 'live' });
}

export function useUpcomingMatches() {
  return useMatches({ status: 'scheduled' });
}
