import { useMemo, useState } from 'react';
import ResourcePicker from '../../components/ResourcePicker.jsx';

const initialForm = {
  topic: '',
  className: '',
  objective: '',
  duration: '35 min',
  materials: '',
  starter: '',
  mainActivity: '',
  assessment: '',
  resourceIds: []
};

function normalize(payload) {
  return {
    ...payload,
    resourceIds: Array.isArray(payload.resourceIds) ? payload.resourceIds : []
  };
}

export default function LessonPlannerPanel({
  data,
  templates = [],
  resources = [],
  onCreate,
  onUpdate,
  onDelete,
  onSaveTemplate,
  onDeleteTemplate,
  onGenerateWorksheet
}) {
  const [form, setForm] = useState(initialForm);
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [templateName, setTemplateName] = useState('');

  const filteredData = useMemo(() => data.filter((item) => (
    `${item.topic} ${item.className} ${item.objective} ${item.materials || ''}`.toLowerCase().includes(search.toLowerCase())
  )), [data, search]);

  function handleSubmit(event) {
    event.preventDefault();
    const payload = normalize(form);

    if (editingId) {
      onUpdate(editingId, payload);
      setEditingId(null);
    } else {
      onCreate(payload);
    }

    setForm(initialForm);
  }

  function handleEdit(item) {
    setEditingId(item.id);
    setForm({
      topic: item.topic,
      className: item.className,
      objective: item.objective,
      duration: item.duration,
      materials: item.materials || '',
      starter: item.starter || '',
      mainActivity: item.mainActivity || '',
      assessment: item.assessment || '',
      resourceIds: item.resourceIds || []
    });
  }

  function applyTemplate(template) {
    setForm({
      ...initialForm,
      ...template.payload,
      resourceIds: template.payload.resourceIds || []
    });
  }

  function saveCurrentTemplate() {
    if (!templateName.trim()) return;
    onSaveTemplate(templateName.trim(), normalize(form));
    setTemplateName('');
  }

  return (
    <section className="panel-stack">
      <div className="card split-card">
        <div>
          <h2>Lesson Planner</h2>
          <p className="muted">Plan lessons, link real vault resources, then spin them into worksheet drafts with one click.</p>
        </div>
        <span className="badge">{data.length} plans</span>
      </div>

      <div className="card split-card align-center">
        <div>
          <p className="eyebrow">Templates</p>
          <h3>Reusable lesson structures</h3>
        </div>
        <div className="inline-actions">
          <input value={templateName} onChange={(event) => setTemplateName(event.target.value)} placeholder="Template name" />
          <button className="ghost-button" type="button" onClick={saveCurrentTemplate}>Save current form as template</button>
        </div>
      </div>

      {templates.length > 0 && (
        <div className="template-grid">
          {templates.map((template) => (
            <div key={template.id} className="mini-card">
              <strong>{template.name}</strong>
              <p className="muted">Duration: {template.payload.duration || 'Not set'}</p>
              <div className="inline-actions">
                <button className="ghost-button" type="button" onClick={() => applyTemplate(template)}>Apply</button>
                <button className="danger-button" type="button" onClick={() => onDeleteTemplate(template.id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="card">
        <h3>{editingId ? 'Edit lesson plan' : 'Build a lesson plan'}</h3>
        <form className="form-grid" onSubmit={handleSubmit}>
          <label>
            <span>Topic</span>
            <input value={form.topic} onChange={(event) => setForm({ ...form, topic: event.target.value })} placeholder="Simple pendulum" required />
          </label>
          <label>
            <span>Class</span>
            <input value={form.className} onChange={(event) => setForm({ ...form, className: event.target.value })} placeholder="STD VI" required />
          </label>
          <label>
            <span>Duration</span>
            <input value={form.duration} onChange={(event) => setForm({ ...form, duration: event.target.value })} placeholder="35 min" required />
          </label>
          <label className="full-span">
            <span>Objective</span>
            <textarea value={form.objective} onChange={(event) => setForm({ ...form, objective: event.target.value })} required />
          </label>
          <label className="full-span">
            <span>Materials</span>
            <textarea value={form.materials} onChange={(event) => setForm({ ...form, materials: event.target.value })} placeholder="Books, apparatus, diagrams..." />
          </label>
          <label className="full-span">
            <span>Starter</span>
            <textarea value={form.starter} onChange={(event) => setForm({ ...form, starter: event.target.value })} placeholder="Hook, warm-up, starter question..." />
          </label>
          <label className="full-span">
            <span>Main activity</span>
            <textarea value={form.mainActivity} onChange={(event) => setForm({ ...form, mainActivity: event.target.value })} placeholder="Teaching flow, board work, experiment..." />
          </label>
          <label className="full-span">
            <span>Assessment</span>
            <textarea value={form.assessment} onChange={(event) => setForm({ ...form, assessment: event.target.value })} placeholder="Exit ticket, oral questions, homework..." />
          </label>
          <div className="full-span">
            <ResourcePicker
              resources={resources}
              selectedIds={form.resourceIds}
              onChange={(resourceIds) => setForm({ ...form, resourceIds })}
              label="Lesson resources"
              helperText="Pick vault items instead of typing raw resource IDs."
            />
          </div>
          <div className="full-span form-actions">
            <button className="primary-button" type="submit">{editingId ? 'Update lesson plan' : 'Save lesson plan'}</button>
            {editingId && (
              <button
                className="ghost-button"
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForm(initialForm);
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
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search topic, class, objective, materials..." />
        </div>
      </div>

      <div className="card list-card">
        {filteredData.map((item) => (
          <div key={item.id} className="item-card">
            <div className="item-card-header">
              <div>
                <strong>{item.topic}</strong>
                <p className="muted">{item.className} | {item.duration}</p>
              </div>
              <div className="inline-actions">
                <button className="ghost-button" onClick={() => onGenerateWorksheet(item.id)}>Auto-draft worksheet</button>
                <button className="ghost-button" onClick={() => handleEdit(item)}>Edit</button>
                <button className="danger-button" onClick={() => onDelete(item.id)}>Delete</button>
              </div>
            </div>
            <p><strong>Objective:</strong> {item.objective}</p>
            {item.materials && <p><strong>Materials:</strong> {item.materials}</p>}
            {item.starter && <p><strong>Starter:</strong> {item.starter}</p>}
            {item.mainActivity && <p><strong>Main activity:</strong> {item.mainActivity}</p>}
            {item.assessment && <p><strong>Assessment:</strong> {item.assessment}</p>}
            {item.resourceIds?.length ? (
              <p><strong>Resources:</strong> {item.resourceIds.map((resourceId) => resources.find((resource) => resource.id === resourceId)?.title || resourceId).join(', ')}</p>
            ) : null}
          </div>
        ))}
        {!filteredData.length && <p className="muted">No lesson plans match that search.</p>}
      </div>
    </section>
  );
}
