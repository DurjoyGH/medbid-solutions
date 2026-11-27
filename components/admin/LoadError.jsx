// Shown instead of a report that could not be loaded or may not be viewed.
import { AdminCard } from '@/components/admin/AdminShared';

export default function LoadError({ message }) {
  return (
    <AdminCard className="mx-auto max-w-xl text-center">
      <p className="text-sm text-ink/70" role="alert">{message}</p>
    </AdminCard>
  );
}
