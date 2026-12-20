import React, { useEffect, useMemo, useState } from 'react';
import TicketDialog from './components/TicketDialog.jsx';
import { api } from './api.js';
import { PRIORITIES, STATUSES, CATEGORIES } from '../server/lib/ticket.js';

const slug = (value) => value.toLowerCase().replaceAll(' ', '-');
const shortId = (id) => 'IT-' + id.slice(-6).toUpperCase();
const formatDate = (value) => new Date(value).toLocaleDateString('en-IN', {day:'numeric',month:'short',year:'numeric'});
const icon = { total:'▤', open:'◉', progress:'◷', resolved:'✓' };

function Metric({ label, count, type, help, active, onClick }) {
  return <button className={'metric ' + (active ? 'active' : '')} onClick={onClick}>
    <div className={'metric-icon '+type}>{icon[type]}</div>
    <div className="metric-copy"><span>{label}</span><strong>{count}</strong><small>{help}</small></div>
  </button>;
}
function StatusTag({ value }) { return <span className={'tag '+slug(value)}><i />{value}</span>; }
function PriorityTag({ value }) { return <span className={'priority '+slug(value)}><i />{value}</span>; }

export default function App() {
  const [tickets, setTickets] = useState([]);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('All');
  const [priority, setPriority] = useState('All');
  const [category, setCategory] = useState('All');
  const [dialog, setDialog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [selected, setSelected] = useState(null);

  async function load() {
    setLoading(true);
    setError('');
    try { setTickets(await api.list()); }
    catch (error) { setError(error.message); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);

  const counts = useMemo(() => ({
    total: tickets.length,
    open: tickets.filter(t => t.status === 'Open').length,
    progress: tickets.filter(t => t.status === 'In Progress').length,
    resolved: tickets.filter(t => t.status === 'Resolved').length
  }), [tickets]);
  const visible = useMemo(() => {
    const term = query.toLowerCase().trim();
    return tickets.filter(t =>
      (status === 'All' || t.status === status) &&
      (priority === 'All' || t.priority === priority) &&
      (category === 'All' || t.category === category) &&
      (!term || [t.title, t.requester, t.description, t.assignee, shortId(t._id)].some(v => (v || '').toLowerCase().includes(term)))
    );
  }, [tickets, query, status, priority, category]);
  const detail = tickets.find(t => t._id === selected);
  const reset = () => { setQuery(''); setStatus('All'); setPriority('All'); setCategory('All'); };
  const selectStatus = (value) => { setStatus(value); setSelected(null); };

  async function save(data) {
    if (dialog.ticket) {
      const updated = await api.update(dialog.ticket._id, data);
      setTickets(previous => previous.map(t => t._id === updated._id ? updated : t));
      setNotice('Ticket updated successfully.');
    } else {
      const created = await api.create(data);
      setTickets(previous => [created, ...previous]);
      reset();
      setNotice('New ticket created successfully.');
    }
  }

  async function updateStatus(ticket, next) {
    setBusy(true); setError(''); setNotice('');
    try {
      const updated = await api.update(ticket._id, { status: next });
      setTickets(previous => previous.map(t => t._id === updated._id ? updated : t));
      setNotice('Status updated to ' + next + '.');
    } catch (error) { setError(error.message); }
    finally { setBusy(false); }
  }

  async function remove(ticket) {
    if (!window.confirm('Delete this ticket permanently?')) return;
    setBusy(true); setError(''); setNotice('');
    try {
      await api.remove(ticket._id);
      setTickets(previous => previous.filter(t => t._id !== ticket._id));
      if (selected === ticket._id) setSelected(null);
      setNotice('Ticket deleted.');
    } catch (error) { setError(error.message); }
    finally { setBusy(false); }
  }

  return <div className="shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark">R<span>✓</span></div><div><b>ResolveIT</b><small>Support desk</small></div></div>
      <nav aria-label="Ticket navigation">
        <p>WORKSPACE</p>
        <button className={status === 'All' ? 'nav-active' : ''} onClick={() => { reset(); setSelected(null); }}><span>▦</span> All tickets <small>{counts.total}</small></button>
        <button className={status === 'Open' ? 'nav-active' : ''} onClick={() => selectStatus('Open')}><span>◉</span> Open <small>{counts.open}</small></button>
        <button className={status === 'In Progress' ? 'nav-active' : ''} onClick={() => selectStatus('In Progress')}><span>◷</span> In progress <small>{counts.progress}</small></button>
        <button className={status === 'Resolved' ? 'nav-active' : ''} onClick={() => selectStatus('Resolved')}><span>✓</span> Resolved <small>{counts.resolved}</small></button>
      </nav>
      <div className="side-bottom"><div className="avatar">IT</div><div><b>IT Operations</b><small>Local workspace</small></div></div>
    </aside>
    <main>
      <div className="topbar"><span>Workspace <em> / </em> Support tickets</span><span className="connection"><i className={error ? 'offline' : ''} />{loading ? 'Connecting' : error ? 'Check connection' : 'Workspace ready'}</span></div>
      <div className="content">
        <header className="page-header"><div><div className="eyebrow">IT OPERATIONS</div><h1>Support tickets</h1><p>Track issues, prioritize work and keep your team moving.</p></div><button className="primary" onClick={() => { setNotice(''); setDialog({}); }} disabled={loading || busy}>＋ New ticket</button></header>
        <div className="metrics">
          <Metric label="Total tickets" count={counts.total} type="total" help="All reported issues" active={status === 'All'} onClick={() => selectStatus('All')} />
          <Metric label="Open" count={counts.open} type="open" help="Awaiting action" active={status === 'Open'} onClick={() => selectStatus('Open')} />
          <Metric label="In progress" count={counts.progress} type="progress" help="Being worked on" active={status === 'In Progress'} onClick={() => selectStatus('In Progress')} />
          <Metric label="Resolved" count={counts.resolved} type="resolved" help="Completed issues" active={status === 'Resolved'} onClick={() => selectStatus('Resolved')} />
        </div>
        {error && <div className="error message" role="alert">{error}<button className="secondary" onClick={load} disabled={loading || busy}>Reload</button></div>}
        {notice && <div className="success message" role="status">{notice}<button className="icon-button" onClick={() => setNotice('')} aria-label="Dismiss message">×</button></div>}
        <section className="ticket-panel">
          <header className="panel-head"><div><h2>Ticket queue</h2><p>{visible.length} of {tickets.length} tickets</p></div><button className="secondary" onClick={load} disabled={loading || busy}>↻ Refresh</button></header>
          <div className="filters">
            <label className="search"><span>⌕</span><input aria-label="Search tickets" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search title, requester or ID…" /></label>
            <select aria-label="Filter by status" value={status} onChange={e => setStatus(e.target.value)}><option value="All">All statuses</option>{STATUSES.map(v => <option key={v}>{v}</option>)}</select>
            <select aria-label="Filter by priority" value={priority} onChange={e => setPriority(e.target.value)}><option value="All">All priorities</option>{PRIORITIES.map(v => <option key={v}>{v}</option>)}</select>
            <select aria-label="Filter by category" value={category} onChange={e => setCategory(e.target.value)}><option value="All">All categories</option>{CATEGORIES.map(v => <option key={v}>{v}</option>)}</select>
            <button className="text-button" onClick={reset}>Clear</button>
          </div>
          {loading ? <div className="empty">Loading tickets…</div> : visible.length === 0 ? <div className="empty"><div className="empty-symbol">▤</div><h3>{tickets.length ? 'No matching tickets' : 'No tickets yet'}</h3><p>{tickets.length ? 'Try changing the search or filters.' : 'Create a ticket to start tracking a support issue.'}</p><button className="secondary" onClick={tickets.length ? reset : () => setDialog({})}>{tickets.length ? 'Clear filters' : 'Create ticket'}</button></div> :
          <div className="table-wrap"><table>
            <thead><tr><th>Ticket / issue</th><th>Priority</th><th>Status</th><th>Assigned to</th><th>Created</th><th>Actions</th></tr></thead>
            <tbody>{visible.map(ticket => <tr key={ticket._id} className={selected === ticket._id ? 'selected' : ''}>
              <td><button className="ticket-title" onClick={() => setSelected(ticket._id)}>{ticket.title}</button><div className="ticket-meta">{shortId(ticket._id)} · {ticket.category} · {ticket.requester}</div></td>
              <td><PriorityTag value={ticket.priority} /></td><td><StatusTag value={ticket.status} /></td><td className="assignee">{ticket.assignee || 'Unassigned'}</td><td className="date">{formatDate(ticket.createdAt)}</td>
              <td><div className="row-actions"><button className="small-button" onClick={() => setDialog({ticket})} disabled={busy}>Edit</button><button className="small-button danger" onClick={() => remove(ticket)} disabled={busy}>Delete</button></div></td>
            </tr>)}</tbody>
          </table></div>}
        </section>
        {detail && <section className="detail"><div className="panel-head"><div><div className="eyebrow">{shortId(detail._id)}</div><h2>{detail.title}</h2></div><button className="icon-button" onClick={() => setSelected(null)} aria-label="Close details">×</button></div><div className="detail-body"><StatusTag value={detail.status} /><PriorityTag value={detail.priority} /><p>{detail.description}</p><div className="ticket-meta">Requested by {detail.requester} · {detail.category} · Assigned to {detail.assignee || 'Unassigned'}</div><label>Update status <select value={detail.status} disabled={busy} onChange={e => updateStatus(detail, e.target.value)}>{STATUSES.map(v => <option key={v}>{v}</option>)}</select></label></div></section>}
      </div>
      <footer className="footer">ResolveIT · MERN support desk</footer>
    </main>
    {dialog && <TicketDialog ticket={dialog.ticket} onSave={save} onClose={() => setDialog(null)} />}
  </div>;
}
