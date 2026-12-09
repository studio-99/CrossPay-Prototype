export function DemoBadge({ label, size = 'small' }: { label: string; size: 'small' | 'medium' }) {
  return <span className={`demo-badge demo-badge-${size}`}>{label}</span>
}
