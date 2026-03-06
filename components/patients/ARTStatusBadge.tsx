import { Badge } from '@/components/ui/Badge';
import { getArtStatusLabel } from '@/utils/helpers';
import type { Patient } from '@/types/patient';

interface ARTStatusBadgeProps {
  status: Patient['artStatus'];
}

const statusVariantMap: Record<
  Patient['artStatus'],
  'success' | 'warning' | 'error' | 'info' | 'default'
> = {
  active: 'success',
  defaulter: 'warning',
  lost_to_follow_up: 'error',
  transferred: 'info',
  deceased: 'default',
};

export function ARTStatusBadge({ status }: ARTStatusBadgeProps) {
  return <Badge label={getArtStatusLabel(status)} variant={statusVariantMap[status]} />;
}
