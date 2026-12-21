'use client';

import { MyQuickList, type FavoriteResource } from '@/components/portal/MyQuickList';

type PortalDashboardProps = {
  favorites: FavoriteResource[];
  onRemoveFavorite: (id: string | number) => void;
};

export function PortalDashboard({
  favorites,
  onRemoveFavorite,
}: PortalDashboardProps) {
  return <MyQuickList favorites={favorites} onRemove={onRemoveFavorite} />;
}
