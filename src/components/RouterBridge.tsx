import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { setNavigator } from '../lib/authClient';

export default function RouterBridge() {
  const navigate = useNavigate();
  useEffect(() => {
    setNavigator((to: string, opts?: { replace?: boolean }) => {
      navigate(to, opts ?? {});
    });
    return () => setNavigator(() => {});
  }, [navigate]);
  return null;
}
