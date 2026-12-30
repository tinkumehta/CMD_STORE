import { useEffect, useState } from 'react';
import { reconApi } from '../api/reconApi';

export const money = (n) => {
  const v = Number(n) || 0;
  if (Math.abs(v) >= 1e7) return `₹${(v / 1e7).toFixed(2)} Cr`;
  if (Math.abs(v) >= 1e5) return `₹${(v / 1e5).toFixed(2)} L`;
  return `₹${v.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
};

export const useRecon = (project = 'ALL', fy = 'ALL') => {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    reconApi
      .getSummary({ project, fy })
      .then((res) => {
        setData(res.data);
        setError('');
      })
      .catch((err) => {
        const status = err.response?.status;
        if (status === 401) setError('Please log in to view payment data.');
        else if (status === 404) setError('No file uploaded yet.');
        else setError('Could not load payment data.');
      });
  }, [project, fy]);

  return { data, error };
};