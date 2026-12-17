import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import api, { errorText } from '../services/api';

// Reloads when the screen is focused or a filter changes. Old responses are ignored.
export function useNotes(q = '', category = '', sort = 'recent') {
  const [state, setState] = useState({ notes: [], loading: true, error: '' });
  const [attempt, setAttempt] = useState(0);
  useFocusEffect(useCallback(() => {
    let active = true;
    setState(x => ({ ...x, loading: true, error: '' }));
    api.get('/notes', { params: { q: q.trim(), category, sort } })
      .then(r => active && setState({ notes: r.data.notes, loading: false, error: '' }))
      .catch(e => active && setState({ notes: [], loading: false, error: errorText(e) }));
    return () => { active = false; };
  }, [q, category, sort, attempt]));
  return { ...state, retry: () => setAttempt(n => n + 1) };
}
