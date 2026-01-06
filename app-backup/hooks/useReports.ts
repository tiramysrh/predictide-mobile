import { useEffect, useState } from 'react';
import { firestoreHelpers } from '../../firebase';

export function useReports() {
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = firestoreHelpers.listenReportsForRole((docs: any[]) => {
      setReports(docs);
      setLoading(false);
    });

    return () => (unsub && typeof unsub === 'function' ? unsub() : undefined);
  }, []);

  return { reports, loading };
}
