import { useEffect, useState, type ComponentType } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowRight, ArrowUpRight, Boxes, CircleAlert, CircleCheck, Compass, FileText, Mail, PackageCheck, Search, ShieldCheck, SlidersHorizontal } from 'lucide-react';
import { useGetAdminOverview, useListAdminEnquiries, useUpdateAdminEnquiry } from '@workspace/api-client-react';
import type { AdminEnquiry, AdminEnquiryUpdate } from '@workspace/api-client-react';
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

/**
 * One enquiry. A new status is sent with the Save button, not by the list itself: on Windows the arrow
 * keys change a closed list at once, so a keyboard user would save every status passed on the way.
 */
function EnquiryRow({ record: r, saving, onSave }: { record: AdminEnquiry; saving: boolean; onSave: (status: string) => void }) {
  const [draft, setDraft] = useState(r.status);
  useEffect(() => setDraft(r.status), [r.status]);
  const options: readonly string[] = adminStatuses[r.kind as AdminKind];
  const changed = draft !== r.status;
  return <tr role="row">
    <th role="rowheader" scope="row" data-label="Reference"><b className="reference">{r.reference}</b><small>{r.kind}</small></th>
    <td role="cell" data-label="Enquiry"><b>{r.name}</b><small>{r.company || 'No company given'}</small></td>
    <td role="cell" data-label="Contact"><b>{r.email || 'No email given'}</b><small>{r.phone || 'No phone given'}</small></td>
    <td role="cell" data-label="Received">{new Date(r.createdAt).toLocaleDateString('en-GB', { dateStyle: 'medium', timeZone: 'Asia/Riyadh' })}</td>
    <td role="cell" data-label="Status">
      <span className={`status-pill status-${r.status.toLowerCase().replaceAll(' ', '-')}`}>{r.status}</span>
      <form className="admin-change" onSubmit={e => { e.preventDefault(); if (changed && !saving) onSave(draft); }}>
        <select aria-label={`New status for ${r.reference}, ${r.name}`} value={draft} onChange={e => setDraft(e.target.value)}>
          {!options.includes(r.status) && <option>{r.status}</option>}
          {options.map(s => <option key={s}>{s}</option>)}
        </select>
        <button type="submit" aria-disabled={!changed || saving} aria-label={`Save status of ${r.reference}`}>{saving ? 'Saving…' : 'Save'}</button>
      </form>
    </td>
  </tr>;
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
  const [saved, setSaved] = useState('');
  const update = useUpdateAdminEnquiry({ mutation: {
    onMutate: () => setSaved(''),
    onSuccess: r => setSaved(`${r.reference} is now “${r.status}”.`),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['admin'] }),
  } });
  const records = enquiries.data ?? [];
  const statusOptions: readonly string[] = kind ? adminStatuses[kind] : allStatuses;
  const chooseKind = (next: AdminKind | '') => {
    setKind(next);
    if (next && !(adminStatuses[next] as readonly string[]).includes(status)) setStatus('');
  };
  const kpis: [string, number | undefined, ComponentType<{ size?: number; 'aria-hidden'?: boolean }>][] = [
    ['Logistics', overview.data?.logistics, Boxes], ['Travel', overview.data?.travel, Compass],
    ['Contact', overview.data?.contact, Mail], ['Shipments', overview.data?.shipments, PackageCheck],
  ];

  const filtered = Boolean(kind || status || search);
  const count = enquiries.data ? `${records.length} ${records.length === 1 ? 'record' : 'records'}` : '';

  // The staff area is in English only, so it says so when opened from the Arabic site.
  return <div className="admin-page" lang="en" dir="ltr">
    <a className="az-skip" href="#main">Skip to content</a>
    <aside className="admin-sidebar" aria-label="Staff area">
      <Brand />
      <nav aria-label="Staff pages">
        <div className="admin-nav-label">Workspace</div>
        <Link href="/admin" className="admin-nav active" aria-current="page"><SlidersHorizontal size={18} aria-hidden="true" /> Overview</Link>
        <Link href="/" className="admin-nav"><ArrowUpRight size={18} aria-hidden="true" /> Public website</Link>
      </nav>
      <div className="admin-sidebar-bottom"><span>Airzone Group</span><small>Management workspace</small></div>
    </aside>
    <main className="admin-main" id="main" tabIndex={-1}>
      <div className="admin-topbar">
        <div><span className="admin-kicker">Operations / Overview</span><h1>Enquiry overview</h1></div>
        <Link href="/" className="admin-view-site">View website <ArrowUpRight size={16} aria-hidden="true" /></Link>
      </div>
      {overview.isError && <div className="admin-error" role="alert"><CircleAlert aria-hidden="true" />{accessMessage(overview.error)}</div>}
      {overview.isLoading && <div className="admin-kpis" role="status" aria-label="Loading totals">{[1, 2, 3, 4].map(n => <div className="kpi skeleton" key={n} />)}</div>}
      {overview.data && <ul className="admin-kpis" aria-label="Totals">{kpis.map(([label, value, Icon]) => <li className="kpi" key={label}>
        <div><span>{label}</span><Icon size={18} aria-hidden /></div>
        <b data-testid={`text-admin-${label.toLowerCase()}`}>{value}</b><small>Records available</small>
      </li>)}</ul>}
      <section className="admin-table-panel" aria-labelledby="admin-enquiries">
        <div className="table-heading">
          <div><span className="admin-kicker">Incoming</span><h2 id="admin-enquiries">Enquiries</h2></div>
          <span className="record-count" role="status">{count}</span>
        </div>
        <div className="table-tools">
          <div className="admin-field admin-field-search"><label htmlFor="admin-search">Search</label>
            <span className="admin-search"><Search size={17} aria-hidden="true" /><input id="admin-search" type="search" placeholder="Name, email, company or reference" value={search} onChange={e => setSearch(e.target.value)} /></span>
          </div>
          <div className="admin-field"><label htmlFor="admin-type">Type</label>
            <select id="admin-type" value={kind} onChange={e => chooseKind(e.target.value as AdminKind | '')}>
              <option value="">All enquiries</option>{kinds.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </div>
          <div className="admin-field"><label htmlFor="admin-status">Status</label>
            <select id="admin-status" value={status} onChange={e => setStatus(e.target.value)}>
              <option value="">All statuses</option>{statusOptions.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          {filtered && <button type="button" className="admin-clear" onClick={() => { setKind(''); setStatus(''); setSearch(''); }}>Clear filters</button>}
        </div>
        {update.isError && <div className="admin-error" role="alert"><CircleAlert aria-hidden="true" />The status was not changed. Try again.</div>}
        <p className={saved ? 'admin-saved' : 'sr-only'} role="status">{saved && <CircleCheck size={18} aria-hidden="true" />}{saved}</p>
        {enquiries.isLoading
          ? <div className="table-skeleton" role="status" aria-label="Loading enquiries">{[0, 1, 2, 3].map(i => <i key={i} />)}</div>
          : enquiries.isError
            ? <div className="admin-empty"><CircleAlert aria-hidden="true" /><b>Could not load enquiries</b><p>{accessMessage(enquiries.error)}</p></div>
            : records.length === 0
              ? <div className="admin-empty"><FileText aria-hidden="true" /><b>No enquiries found</b><p>Try another search or filter.</p></div>
              // Roles are written out because small screens show each row as a card, which would otherwise stop screen readers seeing a table.
              : <div className="table-scroll"><table role="table" aria-labelledby="admin-enquiries">
                <thead role="rowgroup"><tr role="row">{['Reference', 'Enquiry', 'Contact', 'Received', 'Status'].map(h => <th role="columnheader" scope="col" key={h}>{h}</th>)}</tr></thead>
                <tbody role="rowgroup">{records.map(r => <EnquiryRow key={r.id} record={r} saving={update.isPending && update.variables?.id === r.id}
                  onSave={next => update.mutate({ id: r.id, data: { status: next } as AdminEnquiryUpdate })} />)}</tbody>
              </table></div>}
      </section>
      <div className="admin-footnote"><ShieldCheck size={17} aria-hidden="true" /> Enquiry data is visible to authorized administrators.</div>
    </main>
  </div>;
}

/**
 * The API checks Clerk sign-ins, but this website has no sign-in form yet: it needs the company's
 * Clerk account. Until then this page says so instead of offering a button that leads nowhere.
 */
export function AuthPage() {
  return <div className="auth-screen" lang="en" dir="ltr">
    <a className="az-skip" href="#main">Skip to content</a>
    <header className="auth-brand-side">
      <Brand />
      <div><div className="eyebrow eyebrow-gold"><span />Airzone Group · Admin</div><p className="auth-slogan">Clear service<br /><i>starts inside.</i></p><p>Secure access for Airzone Group administrators.</p></div>
      <span>Saudi Arabia / Group operations</span>
    </header>
    <main className="auth-content" id="main" tabIndex={-1}>
      <Link className="auth-back" href="/"><ArrowRight className="auth-back-arrow" size={16} aria-hidden="true" /> Back to Airzone Group</Link>
      <div className="auth-card">
        <span className="auth-lock"><ShieldCheck size={21} aria-hidden="true" /></span>
        <div className="eyebrow"><span />Administrator access</div>
        <h1>Staff sign-in is not available yet</h1>
        <p>Secure sign-in has not been connected to this website, so staff records cannot be opened here.</p>
        <Link href="/contact" className="az-btn az-btn-primary">Contact Airzone <ArrowRight size={16} aria-hidden="true" /></Link>
      </div>
    </main>
  </div>;
}
