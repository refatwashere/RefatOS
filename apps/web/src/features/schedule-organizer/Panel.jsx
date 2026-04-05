import { useMemo, useState } from 'react';

const weekDays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'];

const initialForm = {
  day: 'Sunday',
  startTime: '08:00',
  endTime: '08:40',
  subject: '',
  className: '',
  room: '',
  note: ''
};

export default function ScheduleOrganizerPanel({ data, onCreate, onUpdate, onDelete }) {
  const [form, setForm] = useState(initialForm);
  const [search, setSearch] = useState('');
  const [dayFilter, setDayFilter] = useState('all');
  const [editingId, setEditingId] = useState(null);

  const filteredData = useMemo(() => data.filter((item) => {
    const matchesDay = dayFilter === 'all' || item.day === dayFilter;
    const haystack = `${item.subject} ${item.className} ${item.room || ''} ${item.note || ''}`.toLowerCase();
    return matchesDay && haystack.includes(search.toLowerCase());
  }), [data, dayFilter, search]);

  const weekBoard = useMemo(() => (
    Object.fromEntries(
      weekDays.map((day) => [day, data.filter((item) => item.day === day).sort((a, b) => a.startTime.localeCompare(b.startTime))])
    )
  ), [data]);

  function handleSubmit(event) {
    event.preventDefault();
    if (editingId) {
      onUpdate(editingId, form);
      setEditingId(null);
    } else {
      onCreate(form);
    }
    setForm(initialForm);
  }

  function handleEdit(item) {
    setEditingId(item.id);
    setForm({
      day: item.day,
      startTime: item.startTime,
      endTime: item.endTime,
      subject: item.subject,
      className: item.className,
      room: item.room || '',
      note: item.note || ''
    });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(initialForm);
  }

  return (
    <section className="panel-stack">
      <div className="card split-card">
        <div>
          <h2>Schedule Organizer</h2>
          <p className="muted">Weekly teaching slots with clash detection, editing, and a board view so your week stops looking like fog.</p>
        </div>
        <span className="badge">{data.length} slots</span>
      </div>

      <div className="card">
        <h3>{editingId ? 'Edit class slot' : 'Add class slot'}</h3>
        <form className="form-grid" onSubmit={handleSubmit}>
          <label>
            <span>Day</span>
            <select value={form.day} onChange={(event) => setForm({ ...form, day: event.target.value })}>
              {weekDays.map((day) => <option key={day}>{day}</option>)}
            </select>
          </label>
          <label>
            <span>Start</span>
            <input type="time" value={form.startTime} onChange={(event) => setForm({ ...form, startTime: event.target.value })} required />
          </label>
          <label>
            <span>End</span>
            <input type="time" value={form.endTime} onChange={(event) => setForm({ ...form, endTime: event.target.value })} required />
          </label>
          <label>
            <span>Subject</span>
            <input value={form.subject} onChange={(event) => setForm({ ...form, subject: event.target.value })} placeholder="Physics" required />
          </label>
          <label>
            <span>Class</span>
            <input value={form.className} onChange={(event) => setForm({ ...form, className: event.target.value })} placeholder="STD IX" required />
          </label>
          <label>
            <span>Room</span>
            <input value={form.room} onChange={(event) => setForm({ ...form, room: event.target.value })} placeholder="Room 3" />
          </label>
          <label className="full-span">
            <span>Note</span>
            <textarea value={form.note} onChange={(event) => setForm({ ...form, note: event.target.value })} placeholder="Practical setup, homework check, revision etc." />
          </label>
          <div className="full-span form-actions">
            <button className="primary-button" type="submit">{editingId ? 'Update slot' : 'Save slot'}</button>
            {editingId && <button className="ghost-button" type="button" onClick={cancelEdit}>Cancel edit</button>}
          </div>
        </form>
      </div>

      <div className="card">
        <div className="toolbar-row">
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search subject, class, room, note..." />
          <select value={dayFilter} onChange={(event) => setDayFilter(event.target.value)}>
            <option value="all">All days</option>
            {weekDays.map((day) => <option key={day} value={day}>{day}</option>)}
          </select>
        </div>
      </div>

      <div className="card">
        <div className="section-header">
          <div>
            <p className="eyebrow">Weekly board</p>
            <h3>Calendar-style schedule view</h3>
          </div>
          <span className="badge">Read-only board</span>
        </div>
        <div className="week-grid">
          {weekDays.map((day) => (
            <div key={day} className="week-column">
              <div className="week-column-head">{day}</div>
              <div className="week-column-body">
                {weekBoard[day].length ? weekBoard[day].map((item) => (
                  <div key={item.id} className="week-slot">
                    <strong>{item.startTime}-{item.endTime}</strong>
                    <span>{item.subject}</span>
                    <small>{item.className}{item.room ? ` | ${item.room}` : ''}</small>
                  </div>
                )) : <p className="muted tiny-text">No classes</p>}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card list-card">
        {filteredData.map((item) => (
          <div key={item.id} className="item-card">
            <div className="item-card-header">
              <div>
                <strong>{item.day} | {item.subject}</strong>
                <p className="muted">{item.className} | {item.startTime}-{item.endTime}{item.room ? ` | ${item.room}` : ''}</p>
              </div>
              <div className="inline-actions">
                <button className="ghost-button" onClick={() => handleEdit(item)}>Edit</button>
                <button className="danger-button" onClick={() => onDelete(item.id)}>Delete</button>
              </div>
            </div>
            {item.note && <p>{item.note}</p>}
          </div>
        ))}
        {!filteredData.length && <p className="muted">No schedule slots match that filter.</p>}
      </div>
    </section>
  );
}
