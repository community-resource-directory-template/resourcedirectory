'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { PostgrestError, User } from '@supabase/supabase-js';
import { getSupabase } from '@/lib/supabaseClient';

type FavoritesOp = 'load' | 'add' | 'remove';

const EMPTY_FAVORITE_IDS = new Set<string>();

function logFavoritesError(
  op: FavoritesOp,
  ctx: { userId: string | null; resourceId?: string; sessionUserId?: string | null },
  error: PostgrestError | Error | null,
) {
  if (!error) return;
  const payload = {
    op,
    userId: ctx.userId,
    sessionUserId: ctx.sessionUserId ?? '(not checked)',
    resourceId: ctx.resourceId,
    message: (error as PostgrestError).message ?? (error as Error).message,
    code: (error as PostgrestError).code,
    details: (error as PostgrestError).details,
    hint: (error as PostgrestError).hint,
  };
  console.error('[useFavorites] Supabase error', payload);
}

/** Manages the signed-in user's favorited resource IDs with optimistic updates. */
export function useFavorites(user: User | null) {
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());
  const [loadedUserId, setLoadedUserId] = useState<string | null>(null);
  const userIdRef = useRef<string | null>(null);

  const userId = user?.id ?? null;
  useEffect(() => {
    userIdRef.current = userId;

    if (!userId) {
      return;
    }

    let cancelled = false;

    (async () => {
      const supabase = getSupabase();
      const { data, error } = await supabase
        .from('user_favorites')
        .select('resource_id')
        .eq('user_id', userId);

      if (cancelled) return;

      if (error) {
        logFavoritesError('load', { userId }, error);
        setLoadedUserId(userId);
        return;
      }
      if (!data) {
        setLoadedUserId(userId);
        return;
      }
      const ids = new Set<string>();
      for (const row of data) {
        const rid = (row as { resource_id?: unknown }).resource_id;
        if (rid != null) ids.add(String(rid));
      }
      setFavoriteIds(ids);
      setLoadedUserId(userId);
    })();

    return () => { cancelled = true; };
  }, [userId]);

  const addLocal = useCallback((id: string) => {
    setFavoriteIds(prev => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  }, []);

  const removeLocal = useCallback((id: string) => {
    setFavoriteIds(prev => {
      if (!prev.has(id)) return prev;
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  }, []);

  const toggleFavorite = useCallback(
    async (
      resourceId: string | number,
      details?: { name?: string | null; phone?: string | null; address?: string | null },
    ) => {
      const uid = userIdRef.current;
      if (!uid) {
        console.warn('[useFavorites] toggleFavorite called without an authenticated user');
        return;
      }
      const id = String(resourceId);
      const wasFavorite = favoriteIds.has(id);

      if (wasFavorite) removeLocal(id);
      else addLocal(id);

      const supabase = getSupabase();

      // Confirm the Supabase client actually has the user's session attached.
      // The browser client from @supabase/ssr reads the auth cookie, so this
      // should match `uid`. If it doesn't, the request goes out as anon and
      // RLS will reject it — which is exactly the silent-failure symptom.
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      const sessionUserId = sessionData.session?.user.id ?? null;
      if (sessionError) {
        console.error('[useFavorites] getSession() failed', sessionError);
      }
      if (!sessionUserId) {
        console.error('[useFavorites] No active session — insert/delete will be rejected by RLS', {
          uid,
          sessionUserId,
        });
        if (wasFavorite) addLocal(id);
        else removeLocal(id);
        return;
      }
      if (sessionUserId !== uid) {
        console.warn('[useFavorites] session user mismatch', { uid, sessionUserId });
      }

      if (wasFavorite) {
        const { error, status } = await supabase
          .from('user_favorites')
          .delete()
          .eq('user_id', uid)
          .eq('resource_id', id);
        if (error) {
          logFavoritesError('remove', { userId: uid, resourceId: id, sessionUserId }, error);
          console.error('[useFavorites] delete status', status);
          addLocal(id);
        }
      } else {
        // user_favorites denormalizes the resource fields (resource_name is
        // NOT NULL), so we always include them on insert.
        const row: Record<string, unknown> = {
          user_id: uid,
          resource_id: id,
          resource_name: details?.name?.trim() || 'Unnamed resource',
        };
        if (details?.phone != null) row.resource_phone = details.phone;
        if (details?.address != null) row.resource_address = details.address;

        const { data, error, status } = await supabase
          .from('user_favorites')
          .insert(row)
          .select();
        if (error) {
          logFavoritesError('add', { userId: uid, resourceId: id, sessionUserId }, error);
          console.error('[useFavorites] insert status', status, 'returned rows:', data, 'payload:', row);
          removeLocal(id);
        }
      }
    },
    [favoriteIds, addLocal, removeLocal],
  );

  const removeFavorite = useCallback(
    async (resourceId: string | number) => {
      const uid = userIdRef.current;
      if (!uid) {
        console.warn('[useFavorites] removeFavorite called without an authenticated user');
        return;
      }
      const id = String(resourceId);
      removeLocal(id);

      const supabase = getSupabase();
      const { data: sessionData } = await supabase.auth.getSession();
      const sessionUserId = sessionData.session?.user.id ?? null;
      if (!sessionUserId) {
        console.error('[useFavorites] No active session for removeFavorite', { uid });
        addLocal(id);
        return;
      }

      const { error, status } = await supabase
        .from('user_favorites')
        .delete()
        .eq('user_id', uid)
        .eq('resource_id', id);
      if (error) {
        logFavoritesError('remove', { userId: uid, resourceId: id, sessionUserId }, error);
        console.error('[useFavorites] delete status', status);
        addLocal(id);
      }
    },
    [addLocal, removeLocal],
  );

  const visibleFavoriteIds = userId && loadedUserId === userId ? favoriteIds : EMPTY_FAVORITE_IDS;
  const isFavoriteVisible = useCallback(
    (resourceId: string | number) => visibleFavoriteIds.has(String(resourceId)),
    [visibleFavoriteIds],
  );

  return {
    favoriteIds: visibleFavoriteIds,
    isFavorite: isFavoriteVisible,
    toggleFavorite,
    removeFavorite,
    loading: Boolean(userId) && loadedUserId !== userId,
  };
}
