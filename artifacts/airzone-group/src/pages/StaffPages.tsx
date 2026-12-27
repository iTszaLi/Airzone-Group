import { useEffect, useState, type ComponentType } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowRight, ArrowUpRight, Boxes, CircleAlert, Compass, FileText, Mail, PackageCheck, Search, ShieldCheck, SlidersHorizontal } from 'lucide-react';
import { useGetAdminOverview, useListAdminEnquiries, useUpdateAdminEnquiry } from '@workspace/api-client-react';
import type { AdminEnquiryUpdate } from '@workspace/api-client-react';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { adminStatuses, type AdminKind } from '@/config/admin-statuses';
import { Link } from '@/site/locale';

const kinds: [AdminKind, string][] = [['logistics', 'Logistics'], ['travel', 'Travel'], ['contact', 'Contact'], ['callback', 'Callback']];
const allStatuses = [...new Set(Object.values(adminStatuses).flat())];

const Brand = () => <Link href="/" className="brand brand-inverse" data-testid="link-home" aria-label="Airzone Logistics — Home"><BrandLogo sizes="110px" decorative /></Link>;

/** What to tell staff when their records cannot be opened. */
function accessMessage(error: unknown): string {
  const status = (error as { status?: number } | null)?.status;
  if (status === 401) return 'You are not signed in. Staff sign-in has not been connected to this website yet, so records cannot be opened here.';
  if (status === 403) return 'Your account does not have staff access. Ask the Airzone administrator to give you a role.';
  if (status === 503) return 'The staff area is not available. Sign-in or the enquiry database has not been set up yet.';
  return 'The records could not be loaded. Refresh the page to try again.';
}

/** The value once typing pauses, so each key press is not its own request. */
function useSettled(value: string) {
  const [settled, setSettled] = useState(value);
  useEffect(() => { const id = setTimeout(() => setSettled(value.trim()), 300); return () => clearTimeout(id); }, [value]);
  return settled;
}

export function AdminPage() {
  const queryClient = useQueryClient();
  const [kind, setKind] = useState<AdminKind | ''>('');
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const settledSearch = useSettled(search);
  const overview = useGetAdminOverview({ query: { queryKey: ['admin', 'overview'], retry: false } });
  const params = { ...(kind && { kind }), ...(status && { status }), ...(settledSearch && { search: settledSearch }) };
  const enquiries = useListAdminEnquiries(params, { query: { queryKey: ['admin', 'enquiries', params], retry: false } });
  const update = useUpdateAdminEnquiry({ mutation: { onSettled: () => queryClient.invalidateQueries({ queryKey: ['admin'] }) } });
  const records = enquiries.data ?? [];
  const statusOptions: readonly string[] = kind ? adminStatuses[kind] : allStatuses;
  const chooseKind = (next: AdminKind | '') => {
    setKind(next);
    if (next && !(adminStatuses[next] as readonly string[]).includes(status)) setStatus('');
  };
  const kpis: [string, number | undefined, ComponentType<{ size?: number }>][] = [
    ['Logistics', overview.data?.logistics, Boxes], ['Travel', overview.data?.travel, Compass],
    ['Contact', overview.data?.contact, Mail], ['Shipments', overview.data?.shipments, PackageCheck],
  ];

  return <div className="admin-page">
    <aside className="admin-sidebar">
      <Brand />
      <div className="admin-nav-label">WORKSPACE</div>
      <Link href="/admin" className="admin-nav active"><SlidersHorizontal size={17} /> Overview</Link>
      <Link href="/" className="admin-nav"><ArrowUpRight size={17} className="az-flip" /> Public website</Link>
      <div className="admin-sidebar-bottom"><span>Airzone Group</span><small>Management workspace</small></div>
    </aside>
    <main className="admin-main">
      <div className="admin-topbar">
        <div><span className="admin-kicker">OPERATIONS / OVERVIEW</span><h1>Enquiry overview</h1></div>
        <Link href="/" className="admin-view-site">View website <ArrowUpRight size={15} className="az-flip" /></Link>
      </div>
      {overview.isError && <div className="admin-error" role="alert"><CircleAlert />{accessMessage(overview.error)}</div>}
      {overview.isLoading && <div className="admin-kpis">{[1, 2, 3, 4].map(n => <div className="kpi skeleton" key={n} />)}</div>}
      {overview.data && <div className="admin-kpis">{kpis.map(([label, value, Icon]) => <div className="kpi" key={label}>
        <div><span>{label}</span><Icon size={17} /></div>
        <b data-testid={`text-admin-${label.toLowerCase()}`}>{value}</b><small>Records available</small>
      </div>)}</div>}
      <section className="admin-table-panel">
        <div className="table-heading">
          <div><span className="admin-kicker">INCOMING</span><h2>Enquiries</h2></div>
          {enquiries.data && <span className="record-count">{records.length} {records.length === 1 ? 'record' : 'records'}</span>}
        </div>
        <div className="table-tools">
          <label className="admin-search"><Search size={16} /><input aria-label="Search enquiries" placeholder="Search enquiries" value={search} onChange={e => setSearch(e.target.value)} /></label>
          <select aria-label="Filter by type" value={kind} onChange={e => chooseKind(e.target.value as AdminKind | '')}>
            <option value="">All enquiries</option>{kinds.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
          <select aria-label="Filter by status" value={status} onChange={e => setStatus(e.target.value)}>
            <option value="">All statuses</option>{statusOptions.map(s => <option key={s}>{s}</option>)}
          </select>
        </div>
        {update.isError && <div className="admin-error" role="alert"><CircleAlert />The status was not changed. Try again.</div>}
        {enquiries.isLoading
          ? <div className="table-skeleton">{[0, 1, 2, 3].map(i => <i key={i} />)}</div>
          : enquiries.isError
            ? <div className="admin-empty"><CircleAlert /><b>Could not load enquiries</b><p>{accessMessage(enquiries.error)}</p></div>
            : records.length === 0
              ? <div className="admin-empty"><FileText /><b>No enquiries found</b><p>Try another search or filter.</p></div>
              : <div className="table-scroll"><table>
                <thead><tr><th>REFERENCE</th><th>ENQUIRY</th><th>CONTACT</th><th>RECEIVED</th><th>STATUS</th><th>UPDATE</th></tr></thead>
                <tbody>{records.map(r => {
                  const options: readonly string[] = adminStatuses[r.kind];
                  return <tr key={r.id}>
                    <td><b className="reference">{r.reference}</b><small>{r.kind}</small></td>
                    <td><b>{r.name}</b><small>{r.company || '—'}</small></td>
                    <td><b>{r.email || '—'}</b><small>{r.phone || '—'}</small></td>
                    <td>{new Date(r.createdAt).toLocaleDateString('en-GB', { dateStyle: 'medium', timeZone: 'Asia/Riyadh' })}</td>
                    <td><span className={`status-pill status-${r.status.toLowerCase().replaceAll(' ', '-')}`}>{r.status}</span></td>
                    <td><select aria-label={`Status of ${r.reference}`} value={r.status} disabled={update.isPending}
                      onChange={e => update.mutate({ id: r.id, data: { status: e.target.value } as AdminEnquiryUpdate })}>
                      {!options.includes(r.status) && <option>{r.status}</option>}
                      {options.map(s => <option key={s}>{s}</option>)}
                    </select></td>
                  </tr>;
                })}</tbody>
              </table></div>}
      </section>
      <div className="admin-footnote"><ShieldCheck size={15} /> Enquiry data is visible to authorized administrators.</div>
    </main>
  </div>;
}

/**
 * The API checks Clerk sign-ins, but this website has no sign-in form yet: it needs the company's
 * Clerk account. Until then this page says so instead of offering a button that leads nowhere.
 */
export function AuthPage() {
  return <div className="auth-screen">
    <div className="auth-brand-side">
      <Brand />
      <div><div className="eyebrow eyebrow-gold"><span />AIRZONE GROUP · ADMIN</div><h1>Clear service<br /><i>starts inside.</i></h1><p>Secure access for Airzone Group administrators.</p></div>
      <span>SAUDI ARABIA&nbsp;&nbsp; / &nbsp;&nbsp;GROUP OPERATIONS</span>
    </div>
    <div className="auth-content">
      <Link className="auth-back" href="/"><ArrowRight className="auth-back-arrow" size={15} /> Back to Airzone Group</Link>
      <div className="auth-card">
        <span className="auth-lock"><ShieldCheck size={21} /></span>
        <div className="eyebrow"><span />ADMINISTRATOR ACCESS</div>
        <h2>Staff sign-in is not available yet</h2>
        <p>Secure sign-in has not been connected to this website, so staff records cannot be opened here.</p>
        <Link href="/contact" className="az-btn az-btn-primary">Contact Airzone <ArrowRight size={16} className="az-flip" /></Link>
      </div>
    </div>
  </div>;
}
