import { useCallback, useEffect, useState } from 'react';
import { taskService } from '../services/taskService.js';
import { getApiError } from '../services/api.js';

const EMPTY_PAGINATION = { page: 1, limit: 8, total: 0, totalPages: 1 };

/**
 * Fetches the authenticated user's tasks whenever a filter/sort/page changes.
 * In-flight requests are aborted so stale responses never overwrite new ones.
 */
export function useTasks(query) {
  const queryKey = JSON.stringify(query);
  const [tasks, setTasks] = useState([]);
  const [pagination, setPagination] = useState(EMPTY_PAGINATION);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function loadTasks() {
      setLoading(true);
      setError('');

      try {
        const params = JSON.parse(queryKey);
        const data = await taskService.list(params, { signal: controller.signal });
        if (!active) return;
        setTasks(data.tasks);
        setPagination(data.pagination);
      } catch (err) {
        if (!active || err.code === 'ERR_CANCELED') return;
        setTasks([]);
        setError(getApiError(err).message);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadTasks();

    return () => {
      active = false;
      controller.abort();
    };
  }, [queryKey, reloadKey]);

  const refresh = useCallback(() => setReloadKey((key) => key + 1), []);

  return { tasks, pagination, loading, error, refresh };
}
