import { useEffect, useMemo, useState } from 'react';
import { clearStoredSession, deleteJson, fetchJson, postForm, postJson, putJson } from '../utils/api.js';
import { useAppStore } from '../store/useAppStore.js';

const emptyData = {
  'schedule-organizer': [],
  'reminder-center': [],
  'lesson-planner': [],
  'worksheet-designer': [],
  'resource-vault': []
};

const moduleEndpoints = {
  'schedule-organizer': '/modules/schedule-organizer',
  'reminder-center': '/modules/reminder-center',
  'lesson-planner': '/modules/lesson-planner',
  'worksheet-designer': '/modules/worksheet-designer',
  'resource-vault': '/modules/resource-vault'
};

export function useWorkspaceData() {
  const { accessToken, setSession, setActiveModuleId } = useAppStore();
  const [serverModules, setServerModules] = useState([]);
  const [moduleData, setModuleData] = useState(emptyData);
  const [templates, setTemplates] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [error, setError] = useState('');
  const [flash, setFlash] = useState('');
  const [loading, setLoading] = useState(Boolean(accessToken));

  function normalizeSessionResponse(response) {
    if (!response) return { accessToken: '', refreshToken: '', user: null };
    return {
      accessToken: response.accessToken || response.token || '',
      refreshToken: response.refreshToken || '',
      user: response.user || null
    };
  }

  async function loadData() {
    if (!accessToken) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');

    try {
      const [modules, schedule, reminders, lessons, worksheets, resources, templateItems, me, notificationItems] = await Promise.all([
        fetchJson('/modules'),
        fetchJson('/modules/schedule-organizer'),
        fetchJson('/modules/reminder-center'),
        fetchJson('/modules/lesson-planner'),
        fetchJson('/modules/worksheet-designer'),
        fetchJson('/modules/resource-vault'),
        fetchJson('/templates'),
        fetchJson('/auth/me'),
        fetchJson('/notifications').catch(() => ({ items: [] }))
      ]);

      setServerModules(modules.items || []);
      setModuleData({
        'schedule-organizer': schedule.items || [],
        'reminder-center': reminders.items || [],
        'lesson-planner': lessons.items || [],
        'worksheet-designer': worksheets.items || [],
        'resource-vault': resources.items || []
      });
      setTemplates(templateItems.items || []);
      setNotifications(notificationItems.items || []);
      setSession({ accessToken, refreshToken: useAppStore.getState().refreshToken, user: me.user });
    } catch (loadError) {
      const message = loadError.message || 'Could not load RefatOS data.';
      setError(message);
      if (message.toLowerCase().includes('auth') || message.toLowerCase().includes('session')) {
        clearStoredSession();
        setSession({ accessToken: '', refreshToken: '', user: null });
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (accessToken) {
      loadData();
    } else {
      setServerModules([]);
      setModuleData(emptyData);
      setTemplates([]);
      setNotifications([]);
      setLoading(false);
    }
  }, [accessToken]);

  useEffect(() => {
    if (!flash) return undefined;
    const timer = window.setTimeout(() => setFlash(''), 2500);
    return () => window.clearTimeout(timer);
  }, [flash]);

  const summary = useMemo(() => ({
    scheduleCount: moduleData['schedule-organizer'].length,
    reminderCount: moduleData['reminder-center'].filter((item) => item.status !== 'done').length,
    lessonCount: moduleData['lesson-planner'].length,
    worksheetCount: moduleData['worksheet-designer'].length,
    resourceCount: moduleData['resource-vault'].length,
    templateCount: templates.length,
    unreadNotificationCount: notifications.filter((item) => item.status !== 'read').length
  }), [moduleData, notifications, templates]);

  async function runAction(action, successMessage) {
    try {
      await action();
      await loadData();
      if (successMessage) {
        setFlash(successMessage);
      }
    } catch (actionError) {
      setError(actionError.message || 'Something went wrong.');
    }
  }

  return {
    serverModules,
    moduleData,
    templates,
    notifications,
    error,
    flash,
    loading,
    summary,
    loadData,
    async login(email, password) {
      try {
        const response = await postJson('/auth/login', { email, password });
        const session = normalizeSessionResponse(response);
        setSession(session);
        setFlash(`Welcome back, ${session.user?.name || 'Teacher'}.`);
        setError('');
      } catch (loginError) {
        setError(loginError.message || 'Login failed.');
      }
    },
    async logout() {
      try {
        await postJson('/auth/logout', {});
      } catch {
        // If the token is already stale, clearing local state is still the right outcome.
      } finally {
        clearStoredSession();
        setSession({ accessToken: '', refreshToken: '', user: null });
      }
    },
    createItem(moduleId, payload) {
      return runAction(
        () => postJson(moduleEndpoints[moduleId], payload),
        moduleId === 'lesson-planner' ? 'Lesson saved. Auto-reminder created too.' : 'Saved successfully.'
      );
    },
    updateItem(moduleId, id, payload) {
      return runAction(() => putJson(`${moduleEndpoints[moduleId]}/${id}`, payload), 'Updated successfully.');
    },
    removeItem(moduleId, id) {
      return runAction(() => deleteJson(`${moduleEndpoints[moduleId]}/${id}`), 'Deleted successfully.');
    },
    createTemplate(moduleId, name, payload) {
      return runAction(() => postJson('/templates', { moduleId, name, payload }), 'Template saved.');
    },
    removeTemplate(id) {
      return runAction(() => deleteJson(`/templates/${id}`), 'Template deleted.');
    },
    completeRecurring(id) {
      return runAction(() => postJson(`/modules/reminder-center/${id}/complete`, {}), 'Reminder completed. Next repeat scheduled when applicable.');
    },
    generateWorksheetFromLesson(id) {
      return runAction(async () => {
        await postJson(`/modules/lesson-planner/${id}/generate-worksheet-draft`, {});
        setActiveModuleId('worksheet-designer');
      }, 'Worksheet auto-draft created from lesson plan.');
    },
    uploadResource(formData) {
      return runAction(() => postForm('/modules/resource-vault/upload', formData), 'Resource uploaded.');
    },
    markNotificationRead(id) {
      return runAction(() => postJson(`/notifications/${id}/read`, {}), 'Notification marked as read.');
    }
  };
}
