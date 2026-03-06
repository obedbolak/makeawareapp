//./hooks/useDatabase.ts
import { useEffect, useState } from 'react';
import { getDatabase } from '@/db/database';

export function useDatabase() {
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        await getDatabase();
        if (mounted) setIsReady(true);
      } catch (err) {
        console.error('Database init failed:', err);
        if (mounted) setError(err as Error);
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  return { isReady, error };
}
