import React, { useEffect, useRef, useState } from 'react';
import { CATEGORIES, PRIORITIES, STATUSES } from '../../server/lib/ticket.js';

const empty = { title: '', description: '', requester: '', assignee: '', category: 'Software', priority: 'Medium', status: 'Open' };

export default function TicketDialog({ ticket, onSave, onClose }) {
  const ref = useRef(null);
  const [form, setForm] = useState(() => ({ ...empty, ...ticket }));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => { if (dialog.open) dialog.close(); };
  }, []);
  const field = (name) => ({
    value: form[name],
    onChange: (event) => setForm((previous) => ({ ...previous, [name]: event.target.value }))
  });

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const fields = Object.fromEntries(Object.keys(empty).map(key => [key, form[key]]));
      await onSave(fields);
      onClose();
    } catch (error) {
      setError(error.message);
    } finally {
      setSaving(false);
    }
  }

  return <dialog ref={ref} className="ticket-dialog" onCancel={event => { event.preventDefault(); if (!saving) onClose(); }}>
    <form onSubmit={submit}>
      <header className="dialog-head"><div><h2>{ticket ? 'Edit ticket' : 'New support ticket'}</h2><p>Record the issue and its current status.</p></div>
        <button type="button" className="icon-button" aria-label="Close dialog" onClick={onClose} disabled={saving}>×</button>
      </header>
      <div className="fields">
        <label>Issue title <span>*</span><input {...field('title')} required minLength={3} maxLength={100} placeholder="e.g. Unable to connect to VPN" autoFocus /></label>
        <label>Description <span>*</span><textarea {...field('description')} required minLength={10} maxLength={1000} rows={4} placeholder="Explain what happened and what you expected." /></label>
        <div className="form-grid">
          <label>Requested by <span>*</span><input {...field('requester')} required minLength={2} maxLength={80} placeholder="Employee name" /></label>
          <label>Assigned to<input {...field('assignee')} maxLength={80} placeholder="Optional team or person" /></label>
          <label>Category<select {...field('category')}>{CATEGORIES.map(v => <option key={v}>{v}</option>)}</select></label>
          <label>Priority<select {...field('priority')}>{PRIORITIES.map(v => <option key={v}>{v}</option>)}</select></label>
          <label>Status<select {...field('status')}>{STATUSES.map(v => <option key={v}>{v}</option>)}</select></label>
        </div>
        {error && <div className="error" role="alert">{error}</div>}
      </div>
      <footer className="dialog-actions"><button type="button" className="secondary" onClick={onClose} disabled={saving}>Cancel</button><button className="primary" disabled={saving}>{saving ? 'Saving…' : ticket ? 'Save changes' : 'Create ticket'}</button></footer>
    </form>
  </dialog>;
}
