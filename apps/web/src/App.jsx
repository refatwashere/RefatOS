import AppShell from './features/app/AppShell.jsx';
import LandingPage from './features/landing/LandingPage.jsx';
import { frontendModules } from './features/modules/moduleRegistry.js';
import { useWorkspaceData } from './hooks/useWorkspaceData.js';
import { useAppStore } from './store/useAppStore.js';

export default function App() {
  const { activeModuleId, setActiveModuleId, accessToken, currentUser } = useAppStore();
  const {
    serverModules,
    moduleData,
    templates,
    notifications,
    error,
    flash,
    loading,
    summary,
    loadData,
    login,
    logout,
    createItem,
    updateItem,
    removeItem,
    createTemplate,
    removeTemplate,
    completeRecurring,
    generateWorksheetFromLesson,
    uploadResource,
    markNotificationRead
  } = useWorkspaceData();

  const visibleModules = frontendModules.filter((moduleItem) => {
    if (!currentUser?.role) return true;
    return !moduleItem.allowedRoles || moduleItem.allowedRoles.includes(currentUser.role);
  });

  const activeModule = visibleModules.find((moduleItem) => moduleItem.id === activeModuleId) || visibleModules[0];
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

  if (!accessToken) {
    return <LandingPage onLogin={login} error={error} />;
  }

  return (
    <AppShell
      activeModuleId={activeModuleId}
      setActiveModuleId={setActiveModuleId}
      currentUser={currentUser}
      summary={summary}
      visibleModules={visibleModules}
      serverModules={serverModules}
      notifications={notifications}
      markNotificationRead={markNotificationRead}
      flash={flash}
      error={error}
      loading={loading}
      loadData={loadData}
      logout={logout}
      moduleData={moduleData}
      templates={templates}
      ActivePanel={ActivePanel}
      panelProps={panelProps}
    />
  );
}
