import ModuleCard from '../../components/ModuleCard.jsx';
import DashboardPanel from '../dashboard/DashboardPanel.jsx';

export default function AppShell({
  activeModuleId,
  setActiveModuleId,
  currentUser,
  summary,
  visibleModules,
  serverModules,
  notifications,
  markNotificationRead,
  flash,
  error,
  loading,
  loadData,
  logout,
  moduleData,
  templates,
  ActivePanel,
  panelProps
}) {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-block">
          <p className="eyebrow">Teacher OS</p>
          <h2>RefatOS</h2>
          <p className="muted">v1.4 now behaves like a real working desk: short-lived sessions, calmer scheduling, and fewer surprises.</p>
        </div>
        <button className={`nav-button ${activeModuleId === 'dashboard' ? 'active' : ''}`} onClick={() => setActiveModuleId('dashboard')}>
          Home Dashboard
        </button>
        {visibleModules.map((moduleItem) => (
          <button
            key={moduleItem.id}
            className={`nav-button ${activeModuleId === moduleItem.id ? 'active' : ''}`}
            onClick={() => setActiveModuleId(moduleItem.id)}
          >
            {moduleItem.icon} {moduleItem.title}
          </button>
        ))}
      </aside>

      <main className="main-content">
        <header className="topbar card">
          <div>
            <p className="eyebrow">v1.4 hardened workspace</p>
            <h1>Secure sessions, smarter scheduling, richer teaching content.</h1>
          </div>
          <div className="topbar-meta">
            <span className="badge">{currentUser?.name || 'Teacher'}</span>
            <span className="badge">Role: {currentUser?.role || 'teacher'}</span>
            <span className="badge">Unread alerts: {summary.unreadNotificationCount}</span>
            <span className="badge">Frontend modules: {visibleModules.length}</span>
            <span className="badge">Backend modules: {serverModules.length}</span>
            <button className="ghost-button" onClick={loadData}>Refresh</button>
            <button className="ghost-button" onClick={logout}>Logout</button>
          </div>
        </header>

        {notifications.length > 0 && (
          <section className="card panel-stack">
            <div className="section-header">
              <div>
                <p className="eyebrow">Notification pulse</p>
                <h3>In-app reminders and lesson signals</h3>
              </div>
              <span className="badge">{summary.unreadNotificationCount} unread</span>
            </div>
            <div className="mini-list">
              {notifications.slice(0, 4).map((item) => (
                <div key={item.id} className="mini-list-row">
                  <div>
                    <strong>{item.title}</strong>
                    <p className="muted tiny-text">{item.message}</p>
                  </div>
                  {item.status !== 'read' && (
                    <button className="ghost-button" onClick={() => markNotificationRead(item.id)}>Mark read</button>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {flash && <div className="card flash-card">{flash}</div>}
        {error && <div className="card error-card">{error}</div>}
        {loading && <div className="card muted">Loading workspace...</div>}

        {!loading && (
          activeModuleId === 'dashboard' ? (
            <>
              <DashboardPanel
                summary={summary}
                reminders={moduleData['reminder-center']}
                schedule={moduleData['schedule-organizer']}
                lessons={moduleData['lesson-planner']}
                worksheets={moduleData['worksheet-designer']}
                templates={templates}
                notifications={notifications}
                onOpenModule={setActiveModuleId}
              />
              <section className="module-grid">
                {visibleModules.map((moduleItem) => (
                  <ModuleCard
                    key={moduleItem.id}
                    moduleItem={moduleItem}
                    isActive={activeModuleId === moduleItem.id}
                    onOpen={() => setActiveModuleId(moduleItem.id)}
                  />
                ))}
              </section>
            </>
          ) : (
            ActivePanel ? <ActivePanel {...panelProps} /> : null
          )
        )}
      </main>
    </div>
  );
}
