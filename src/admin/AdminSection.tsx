import { Navigate, useParams } from 'react-router-dom';

import { findEntity } from '@/admin/config';
import { ResourceManager } from '@/admin/ResourceManager';

export function AdminSection(): React.ReactNode {
  const { section } = useParams<{ section: string }>();
  const entity = findEntity(section);

  if (!entity) return <Navigate to="/admin/times" replace />;

  return <ResourceManager key={entity.slug} entity={entity} />;
}
