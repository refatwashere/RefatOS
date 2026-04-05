import LoginCard from './components/LoginCard.jsx';
import ModuleCard from './components/ModuleCard.jsx';
import DashboardPanel from './features/dashboard/DashboardPanel.jsx';
import { frontendModules } from './features/modules/moduleRegistry.js';
import { useWorkspaceData } from './hooks/useWorkspaceData.js';
import { useAppStore } from './store/useAppStore.js';

export default function App() {
  const { activeModuleId, setActiveModuleId, authToken, currentUser, setSession } = useAppStore();
  const {
    serverModules,
    moduleData,
    templates,
    error,
    flash,
    loading,
    summary,
    loadData,
    login,
    createItem,
    updateItem,
    removeItem,
    createTemplate,
    removeTemplate,
    completeRecurring,
    generateWorksheetFromLesson,
    uploadResource
  } = useWorkspaceData();

  const activeModule = frontendModules.find((moduleItem) => moduleItem.id === activeModuleId);
  const ActivePanel = activeModule?.panel;

  const panelProps = activeModule ? {
    data: moduleData[activeModule.id],
    templates: templates.filter((item) => item.moduleId === activeModule.id),
    resources: moduleData['resource-vault'],
    onCreate: (payload) => createItem(activeModule.id, payload),
    onUpdate: (id, payload) => updateItem(activeModule.id, id, payload),
    onDelete: (id) => removeItem(activeModule.id, id),
    onSaveTemplate: (name, payload) => createTemplate(activeModule.id, name, payload),
    onDeleteTemplate: removeTemplate,
    onCompleteRecurring: completeRecurring,
    onGenerateWorksheet: generateWorksheetFromLesson,
    onUpload: uploadResource
  } : {};

  if (!authToken) {
    return <LoginCard onLogin={login} error={error} />;
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-block">
          <p className="eyebrow">Teacher OS</p>
          <h2>RefatOS</h2>
          <p className="muted">A modular teaching desk that stays calm while features keep showing up.</p>
        </div>
        <button className={`nav-button ${activeModuleId === 'dashboard' ? 'active' : ''}`} onClick={() => setActiveModuleId('dashboard')}>
          Home Dashboard
        </button>
        {frontendModules.map((moduleItem) => (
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
            <p className="eyebrow">v1.3 release workspace</p>
            <h1>Secure, export-ready, attachment-friendly.</h1>
          </div>
          <div className="topbar-meta">
            <span className="badge">{currentUser?.name || 'Teacher'}</span>
            <span className="badge">Frontend modules: {frontendModules.length}</span>
            <span className="badge">Backend modules: {serverModules.length}</span>
            <span className="badge">Templates: {templates.length}</span>
            <button className="ghost-button" onClick={loadData}>Refresh</button>
            <button className="ghost-button" onClick={() => setSession({ token: '', user: null })}>Logout</button>
          </div>
        </header>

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
                onOpenModule={setActiveModuleId}
              />
              <section className="module-grid">
                {frontendModules.map((moduleItem) => (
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
