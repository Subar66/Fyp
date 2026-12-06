import { useEffect, useState } from 'react';
import { api } from '../api/client.js';

/** Polls GET /api/health so the home page shows whether the API and database are reachable. */
export function useHealth() {
  const [state, setState] = useState({ loading: true, data: null, error: null });

  useEffect(() => {
    let cancelled = false;
    api('/health')
      .then((data) => !cancelled && setState({ loading: false, data, error: null }))
      .catch((error) => !cancelled && setState({ loading: false, data: null, error }));
    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}
