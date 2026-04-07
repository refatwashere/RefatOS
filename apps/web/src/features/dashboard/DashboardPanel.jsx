import StatCard from '../../components/StatCard.jsx';

function formatScheduleLabel(item) {
  const start = item.startsAt ? new Date(item.startsAt) : null;
  return start
    ? `${start.toLocaleDateString()} | ${start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
    : `${item.day} | ${item.startTime}-${item.endTime}`;
}

export default function DashboardPanel({ summary, reminders, schedule, lessons, worksheets, templates, notifications, onOpenModule }) {
  return (
    <section className="panel-stack">
      <section className="stats-grid">
        <StatCard label="Upcoming classes" value={summary.scheduleCount} hint="Weekly schedule slots" />
        <StatCard label="Open reminders" value={summary.reminderCount} hint="Pending tasks" />
        <StatCard label="Lesson plans" value={summary.lessonCount} hint="Reusable teaching flow" />
        <StatCard label="Worksheet drafts" value={summary.worksheetCount} hint="Export-ready papers" />
        <StatCard label="Templates" value={summary.templateCount} hint="Saved repeat patterns" />
        <StatCard label="Resources" value={summary.resourceCount || 0} hint="Vault attachments" />
        <StatCard label="Unread alerts" value={summary.unreadNotificationCount || 0} hint="Notification center" />
      </section>

      <div className="card split-card align-center">
        <div>
          <p className="eyebrow">Quick launch</p>
          <h2>Pick your next move</h2>
        </div>
        <div className="inline-actions">
          <button className="primary-button" onClick={() => onOpenModule('lesson-planner')}>Plan lesson</button>
          <button className="ghost-button" onClick={() => onOpenModule('worksheet-designer')}>Draft worksheet</button>
          <button className="ghost-button" onClick={() => onOpenModule('resource-vault')}>Open vault</button>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="card list-card">
          <div className="section-header">
            <div>
              <p className="eyebrow">Today-ish</p>
              <h3>Reminder pulse</h3>
            </div>
          </div>
          {reminders.slice(0, 4).map((item) => (
            <div key={item.id} className="item-card compact">
              <strong>{item.title}</strong>
              <p className="muted">{new Date(item.dueAt).toLocaleString()} | {item.priority}</p>
            </div>
          ))}
        </div>
        <div className="card list-card">
          <div className="section-header">
            <div>
              <p className="eyebrow">This week</p>
              <h3>Schedule snapshot</h3>
            </div>
          </div>
          {schedule.slice(0, 4).map((item) => (
            <div key={item.id} className="item-card compact">
              <strong>{item.subject}</strong>
              <p className="muted">{item.className} | {formatScheduleLabel(item)}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="card list-card">
          <div className="section-header">
            <div>
              <p className="eyebrow">Planning shelf</p>
              <h3>Recent lessons</h3>
            </div>
          </div>
          {lessons.slice(0, 3).map((item) => (
            <div key={item.id} className="item-card compact">
              <strong>{item.topic}</strong>
              <p className="muted">{item.className} | {item.duration}</p>
            </div>
          ))}
        </div>
        <div className="card list-card">
          <div className="section-header">
            <div>
              <p className="eyebrow">Content shelf</p>
              <h3>Recent worksheets</h3>
            </div>
          </div>
          {worksheets.slice(0, 3).map((item) => (
            <div key={item.id} className="item-card compact">
              <strong>{item.title}</strong>
              <p className="muted">{item.className} | {item.topic}</p>
            </div>
          ))}
          <p className="muted tiny-text">Templates available: {templates.length}</p>
        </div>
        <div className="card list-card">
          <div className="section-header">
            <div>
              <p className="eyebrow">Alerts</p>
              <h3>Recent notifications</h3>
            </div>
          </div>
          {notifications.slice(0, 3).map((item) => (
            <div key={item.id} className="item-card compact">
              <strong>{item.title}</strong>
              <p className="muted">{item.message}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
