import { useEffect, useCallback, useReducer } from 'react';
import { storage } from '@/utils/storage';

type StorageAction<T> =
  | { type: 'LOADING' }
  | { type: 'LOADED'; value: T | null }
  | { type: 'SET'; value: T }
  | { type: 'REMOVE' }
  | { type: 'ERROR'; error: Error };

interface StorageState<T> {
  isLoading: boolean;
  value: T | null;
  error: Error | null;
}

function reducer<T>(state: StorageState<T>, action: StorageAction<T>): StorageState<T> {
  switch (action.type) {
    case 'LOADING':
      return { ...state, isLoading: true, error: null };
    case 'LOADED':
      return { isLoading: false, value: action.value, error: null };
    case 'SET':
      return { isLoading: false, value: action.value, error: null };
    case 'REMOVE':
      return { isLoading: false, value: null, error: null };
    case 'ERROR':
      return { ...state, isLoading: false, error: action.error };
    default:
      return state;
  }
}

export function useStorageState<T>(key: string, defaultValue?: T) {
  const [state, dispatch] = useReducer(reducer<T>, {
    isLoading: true,
    value: defaultValue ?? null,
    error: null,
  });

  // Load value on mount
  useEffect(() => {
    let mounted = true;

    (async () => {
      dispatch({ type: 'LOADING' });
      try {
        const stored = await storage.get<T>(key);
        if (mounted) {
          dispatch({ type: 'LOADED', value: stored ?? defaultValue ?? null });
        }
      } catch (error) {
        if (mounted) {
          dispatch({ type: 'ERROR', error: error as Error });
        }
      }
    })();

    return () => {
      mounted = false;
    };
  }, [key]);

  // Set value
  const setValue = useCallback(
    async (value: T) => {
      try {
        await storage.set(key, value);
        dispatch({ type: 'SET', value });
      } catch (error) {
        dispatch({ type: 'ERROR', error: error as Error });
      }
    },
    [key]
  );

  // Remove value
  const removeValue = useCallback(async () => {
    try {
      await storage.remove(key);
      dispatch({ type: 'REMOVE' });
    } catch (error) {
      dispatch({ type: 'ERROR', error: error as Error });
    }
  }, [key]);

  return {
    value: state.value as T | null,
    isLoading: state.isLoading,
    error: state.error,
    setValue,
    removeValue,
  };
}
