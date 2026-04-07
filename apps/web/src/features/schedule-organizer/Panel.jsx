import { useMemo, useState } from 'react';

function currentDateInput() {
  return new Date().toISOString().slice(0, 10);
}

const initialForm = {
  title: '',
  date: currentDateInput(),
  startTime: '08:00',
  endTime: '08:40',
  subject: '',
  className: '',
  room: '',
  note: '',
  linkedLessonId: ''
};

function buildWeekDays(referenceDate) {
  const start = new Date(referenceDate);
  start.setDate(start.getDate() - start.getDay());
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    return {
      key: date.toISOString().slice(0, 10),
      label: date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })
    };
  });
}

function buildMonthGrid(referenceDate) {
  const first = new Date(referenceDate.getFullYear(), referenceDate.getMonth(), 1);
  const gridStart = new Date(first);
  gridStart.setDate(first.getDate() - first.getDay());

  return Array.from({ length: 35 }, (_, index) => {
    const date = new Date(gridStart);
    date.setDate(gridStart.getDate() + index);
    return {
      key: date.toISOString().slice(0, 10),
      label: date.getDate(),
      inMonth: date.getMonth() === referenceDate.getMonth()
    };
  });
}

function formatEventTime(item) {
  return `${item.startTime} - ${item.endTime}`;
}

export default function ScheduleOrganizerPanel({ data, onCreate, onUpdate, onDelete }) {
  const [form, setForm] = useState(initialForm);
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [viewMode, setViewMode] = useState('week');
  const [referenceDate, setReferenceDate] = useState(new Date());

  const filteredData = useMemo(() => data.filter((item) => {
    const haystack = `${item.title} ${item.subject} ${item.className} ${item.room || ''} ${item.note || ''}`.toLowerCase();
    return haystack.includes(search.toLowerCase());
  }), [data, search]);

  const weekDays = useMemo(() => buildWeekDays(referenceDate), [referenceDate]);
  const monthGrid = useMemo(() => buildMonthGrid(referenceDate), [referenceDate]);

  const eventsByDate = useMemo(() => data.reduce((accumulator, item) => {
    const key = item.date || item.startsAt?.slice(0, 10);
    if (!accumulator[key]) accumulator[key] = [];
    accumulator[key].push(item);
    accumulator[key].sort((left, right) => left.startTime.localeCompare(right.startTime));
    return accumulator;
  }, {}), [data]);

  function resetForm() {
    setForm(initialForm);
    setEditingId(null);
  }

  function handleSubmit(event) {
    event.preventDefault();
    const payload = {
      ...form,
      title: form.title || `${form.subject} | ${form.className}`
    };

    if (editingId) {
      onUpdate(editingId, payload);
    } else {
      onCreate(payload);
    }

    resetForm();
  }

  function handleEdit(item) {
    setEditingId(item.id);
    setForm({
      title: item.title || '',
      date: item.date,
      startTime: item.startTime,
      endTime: item.endTime,
      subject: item.subject,
      className: item.className,
      room: item.room || '',
      note: item.note || '',
      linkedLessonId: item.linkedLessonId || ''
    });
  }

  function movePeriod(offset) {
    setReferenceDate((current) => {
      const next = new Date(current);
      if (viewMode === 'week') next.setDate(current.getDate() + (7 * offset));
      else next.setMonth(current.getMonth() + offset);
      return next;
    });
  }

  return (
    <section className="panel-stack">
      <div className="card split-card">
        <div>
          <h2>Schedule Organizer</h2>
          <p className="muted">The board is now a real scheduler: week and month views, date-based slots, and lesson-aware timing instead of a glorified table wearing sunglasses.</p>
        </div>
        <span className="badge">{data.length} scheduled slots</span>
      </div>

      <div className="card">
        <h3>{editingId ? 'Edit calendar slot' : 'Create calendar slot'}</h3>
        <form className="form-grid" onSubmit={handleSubmit}>
          <label>
            <span>Date</span>
            <input type="date" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} required />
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
          <label>
            <span>Linked lesson ID</span>
            <input value={form.linkedLessonId} onChange={(event) => setForm({ ...form, linkedLessonId: event.target.value })} placeholder="Optional lessonPlans-* id" />
          </label>
          <label className="full-span">
            <span>Title override</span>
            <input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="Leave blank to auto-build title" />
          </label>
          <label className="full-span">
            <span>Note</span>
            <textarea value={form.note} onChange={(event) => setForm({ ...form, note: event.target.value })} placeholder="Practical setup, homework check, revision etc." />
          </label>
          <div className="full-span form-actions">
            <button className="primary-button" type="submit">{editingId ? 'Update slot' : 'Save slot'}</button>
            {editingId && <button className="ghost-button" type="button" onClick={resetForm}>Cancel edit</button>}
          </div>
        </form>
      </div>

      <div className="card split-card align-center">
        <div className="toolbar-row">
          <button className={viewMode === 'week' ? 'primary-button' : 'ghost-button'} type="button" onClick={() => setViewMode('week')}>Week view</button>
          <button className={viewMode === 'month' ? 'primary-button' : 'ghost-button'} type="button" onClick={() => setViewMode('month')}>Month view</button>
          <button className="ghost-button" type="button" onClick={() => movePeriod(-1)}>Previous</button>
          <button className="ghost-button" type="button" onClick={() => movePeriod(1)}>Next</button>
        </div>
        <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search subject, class, room, note..." />
      </div>

      <div className="card">
        <div className="section-header">
          <div>
            <p className="eyebrow">{viewMode === 'week' ? 'Week' : 'Month'} planner</p>
            <h3>{referenceDate.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</h3>
          </div>
          <span className="badge">MVP scheduler</span>
        </div>

        {viewMode === 'week' ? (
          <div className="calendar-week-grid">
            {weekDays.map((day) => (
              <div key={day.key} className="calendar-day-card">
                <div className="calendar-day-head">{day.label}</div>
                <div className="calendar-day-body">
                  {(eventsByDate[day.key] || []).map((item) => (
                    <button key={item.id} className="calendar-event" type="button" onClick={() => handleEdit(item)}>
                      <strong>{item.subject}</strong>
                      <span>{formatEventTime(item)}</span>
                      <small>{item.className}</small>
                    </button>
                  ))}
                  {!eventsByDate[day.key]?.length && <p className="muted tiny-text">No slots</p>}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="calendar-month-grid">
            {monthGrid.map((day) => (
              <div key={day.key} className={`calendar-month-cell ${day.inMonth ? '' : 'calendar-month-cell-muted'}`}>
                <div className="calendar-month-label">{day.label}</div>
                <div className="calendar-month-events">
                  {(eventsByDate[day.key] || []).slice(0, 3).map((item) => (
                    <button key={item.id} className="calendar-month-event" type="button" onClick={() => handleEdit(item)}>
                      {item.subject} {item.startTime}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="card list-card">
        {filteredData.map((item) => (
          <div key={item.id} className="item-card">
            <div className="item-card-header">
              <div>
                <strong>{item.title}</strong>
                <p className="muted">{item.date} | {item.className} | {formatEventTime(item)}{item.room ? ` | ${item.room}` : ''}</p>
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
