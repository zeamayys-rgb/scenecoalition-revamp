import Link from 'next/link';

export default function AnalyticsNavLink() {
  return <Link href="/admin/analytics" style={{ display: 'block', marginBottom: 16, textDecoration: 'none', fontWeight: 600 }}>Analytics</Link>;
}
