import { useMemo, useState } from 'react';

function getDefaultDueAt() {
  const date = new Date(Date.now() + 3600000);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

const initialForm = {
  title: '',
  dueAt: getDefaultDueAt(),
  priority: 'medium',
  status: 'pending',
  recurrence: 'none',
  recurrenceInterval: 1
};

export default function ReminderCenterPanel({ data, onCreate, onUpdate, onDelete, onCompleteRecurring }) {
  const [form, setForm] = useState(initialForm);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [editingId, setEditingId] = useState(null);

  const filteredData = useMemo(() => data.filter((item) => {
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
    return matchesStatus && item.title.toLowerCase().includes(search.toLowerCase());
  }), [data, search, statusFilter]);

  function handleSubmit(event) {
    event.preventDefault();
    const payload = {
      ...form,
      dueAt: new Date(form.dueAt).toISOString(),
      source: editingId ? (form.source || 'manual') : 'manual',
      recurrenceInterval: Number(form.recurrenceInterval || 1)
    };

    if (editingId) {
      onUpdate(editingId, payload);
      setEditingId(null);
    } else {
      onCreate(payload);
    }

    setForm({ ...initialForm, dueAt: getDefaultDueAt() });
  }

  function toggleStatus(item) {
    if (item.status !== 'done') {
      onCompleteRecurring(item.id);
      return;
    }

    onUpdate(item.id, { ...item, status: 'pending' });
  }

  function handleEdit(item) {
    setEditingId(item.id);
    const date = new Date(item.dueAt);
    const localDue = new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
    setForm({
      title: item.title,
      dueAt: localDue,
      priority: item.priority,
      status: item.status,
      source: item.source || 'manual',
      recurrence: item.recurrence || 'none',
      recurrenceInterval: item.recurrenceInterval || 1
    });
  }

  return (
    <section className="panel-stack">
      <div className="card split-card">
        <div>
          <h2>Reminder Center</h2>
          <p className="muted">Deadlines, repeating tasks, and lesson-linked nudges all live here now.</p>
        </div>
        <span className="badge">{data.filter((item) => item.status !== 'done').length} active</span>
      </div>

      <div className="card">
        <h3>{editingId ? 'Edit reminder' : 'New reminder'}</h3>
        <form className="form-grid" onSubmit={handleSubmit}>
          <label className="full-span">
            <span>Title</span>
            <input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="Prepare worksheet for Monday" required />
          </label>
          <label>
            <span>Due at</span>
            <input type="datetime-local" value={form.dueAt} onChange={(event) => setForm({ ...form, dueAt: event.target.value })} required />
          </label>
          <label>
            <span>Priority</span>
            <select value={form.priority} onChange={(event) => setForm({ ...form, priority: event.target.value })}>
              <option>low</option>
              <option>medium</option>
              <option>high</option>
            </select>
          </label>
          <label>
            <span>Status</span>
            <select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>
              <option>pending</option>
              <option>done</option>
            </select>
          </label>
          <label>
            <span>Repeat</span>
            <select value={form.recurrence} onChange={(event) => setForm({ ...form, recurrence: event.target.value })}>
              <option value="none">No repeat</option>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
            </select>
          </label>
          <label>
            <span>Interval</span>
            <input type="number" min="1" value={form.recurrenceInterval} onChange={(event) => setForm({ ...form, recurrenceInterval: event.target.value })} />
          </label>
          <div className="full-span form-actions">
            <button className="primary-button" type="submit">{editingId ? 'Update reminder' : 'Save reminder'}</button>
            {editingId && (
              <button
                className="ghost-button"
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForm({ ...initialForm, dueAt: getDefaultDueAt() });
                }}
              >
                Cancel edit
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="card">
        <div className="toolbar-row">
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search reminders..." />
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option value="all">All statuses</option>
            <option value="pending">Pending</option>
            <option value="done">Done</option>
          </select>
        </div>
      </div>

      <div className="card list-card">
        {filteredData.map((item) => (
          <div key={item.id} className="item-card">
            <div className="item-card-header">
              <div>
                <strong>{item.title}</strong>
                <p className="muted">
                  {new Date(item.dueAt).toLocaleString()} | {item.priority} | {item.recurrence && item.recurrence !== 'none' ? `Repeats ${item.recurrence}` : 'One-time'}
                </p>
              </div>
              <div className="inline-actions">
                <button className="ghost-button" onClick={() => toggleStatus(item)}>
                  {item.status === 'done' ? 'Mark pending' : 'Complete'}
                </button>
                <button className="ghost-button" onClick={() => handleEdit(item)}>Edit</button>
                <button className="danger-button" onClick={() => onDelete(item.id)}>Delete</button>
              </div>
            </div>
            <p><strong>Status:</strong> {item.status}</p>
          </div>
        ))}
        {!filteredData.length && <p className="muted">No reminders match that search.</p>}
      </div>
    </section>
  );
}
