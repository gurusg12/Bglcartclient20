import { ORDER_STATUS_META } from '../../constants/theme';

export function StatusText({ status, className = '' }) {
  const meta = ORDER_STATUS_META[status] || {
    label: String(status || '').replace(/_/g, ' '),
    color: status === 'APPROVED' || status === 'ACTIVE' || status === 'PAID' || status === 'RESOLVED'
      ? 'text-[#00E995]'
      : status === 'PENDING' || status === 'REQUESTED' || status === 'OPEN' || status === 'IN_PROGRESS'
        ? 'text-[#FFB84D]'
        : status === 'SUSPENDED' || status === 'REJECTED' || status === 'FAILED'
          ? 'text-[#FF5263]'
          : 'text-[#9CB7A8]',
  };
  return (
    <span className={`text-xs font-medium tracking-wide whitespace-nowrap ${meta.color} ${className}`}>
      {meta.label}
    </span>
  );
}
