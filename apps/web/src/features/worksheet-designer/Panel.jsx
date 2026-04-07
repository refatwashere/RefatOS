import { useMemo, useState } from 'react';
import ResourcePicker from '../../components/ResourcePicker.jsx';
import { fetchJson, getApiUrl } from '../../utils/api.js';

function buildQuestion(number, marks = 3, topic = '') {
  return {
    number,
    type: 'structured',
    prompt: topic ? `Question ${number} on ${topic}` : '',
    marks,
    lines: 4,
    diagramSpace: false,
    options: [],
    parts: []
  };
}

function syncQuestionItems(questionCount, marks, topic, currentItems = []) {
  const safeCount = Math.max(1, Number(questionCount || 1));
  const defaultMarks = Math.max(1, Math.round(Number(marks || safeCount) / safeCount));
  const nextItems = Array.from({ length: safeCount }, (_, index) => {
    const currentItem = currentItems[index];
    if (currentItem) {
      return {
        ...currentItem,
        number: index + 1,
        marks: Number(currentItem.marks || defaultMarks),
        lines: Number(currentItem.lines ?? 4),
        options: Array.isArray(currentItem.options) ? currentItem.options : [],
        parts: Array.isArray(currentItem.parts) ? currentItem.parts : []
      };
    }
    return buildQuestion(index + 1, defaultMarks, topic);
  });

  return nextItems;
}

const initialForm = {
  title: '',
  className: '',
  topic: '',
  format: 'O-Level structured',
  marks: 15,
  duration: '35 min',
  questionCount: 5,
  instructions: 'Answer all questions. Show all working. Leave space for diagrams where needed.',
  resourceIds: [],
  questionItems: syncQuestionItems(5, 15, '')
};

function normalize(payload) {
  const marks = Number(payload.marks);
  const questionCount = Number(payload.questionCount);
  const questionItems = syncQuestionItems(questionCount, marks, payload.topic, payload.questionItems).map((question, index) => ({
    ...question,
    number: index + 1,
    marks: Number(question.marks),
    lines: Number(question.lines),
    diagramSpace: Boolean(question.diagramSpace),
    options: Array.isArray(question.options) ? question.options.filter(Boolean) : [],
    parts: Array.isArray(question.parts)
      ? question.parts.map((part, partIndex) => ({
        label: part.label || String.fromCharCode(97 + partIndex),
        prompt: part.prompt || '',
        marks: Number(part.marks || 1),
        lines: Number(part.lines ?? 2)
      }))
      : []
  }));

  return {
    ...payload,
    marks,
    questionCount,
    resourceIds: Array.isArray(payload.resourceIds) ? payload.resourceIds : [],
    questionItems
  };
}

export default function WorksheetDesignerPanel({
  data,
  templates = [],
  resources = [],
  onCreate,
  onUpdate,
  onDelete,
  onSaveTemplate,
  onDeleteTemplate
}) {
  const [form, setForm] = useState(initialForm);
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [templateName, setTemplateName] = useState('');
  const [exportSpec, setExportSpec] = useState(null);

  const filteredData = useMemo(() => data.filter((item) => (
    `${item.title} ${item.className} ${item.topic} ${item.format}`.toLowerCase().includes(search.toLowerCase())
  )), [data, search]);

  function setQuestionCount(nextCount) {
    const questionCount = Number(nextCount);
    setForm((currentForm) => ({
      ...currentForm,
      questionCount,
      questionItems: syncQuestionItems(questionCount, currentForm.marks, currentForm.topic, currentForm.questionItems)
    }));
  }

  function setMarks(nextMarks) {
    const marks = Number(nextMarks);
    setForm((currentForm) => ({
      ...currentForm,
      marks,
      questionItems: syncQuestionItems(currentForm.questionCount, marks, currentForm.topic, currentForm.questionItems)
    }));
  }

  function setTopic(nextTopic) {
    setForm((currentForm) => ({
      ...currentForm,
      topic: nextTopic,
      questionItems: syncQuestionItems(currentForm.questionCount, currentForm.marks, nextTopic, currentForm.questionItems)
    }));
  }

  function updateQuestionItem(index, updates) {
    setForm((currentForm) => ({
      ...currentForm,
      questionItems: currentForm.questionItems.map((item, itemIndex) => (
        itemIndex === index ? { ...item, ...updates, number: index + 1 } : item
      ))
    }));
  }

  function updateQuestionPart(questionIndex, partIndex, updates) {
    const question = form.questionItems[questionIndex];
    const nextParts = question.parts.map((part, index) => index === partIndex ? { ...part, ...updates } : part);
    updateQuestionItem(questionIndex, { parts: nextParts });
  }

  function addStructuredPart(questionIndex) {
    const question = form.questionItems[questionIndex];
    updateQuestionItem(questionIndex, {
      parts: [...(question.parts || []), { label: String.fromCharCode(97 + (question.parts?.length || 0)), prompt: '', marks: 1, lines: 2 }]
    });
  }

  function autoFillQuestions() {
    setForm((currentForm) => ({
      ...currentForm,
      questionItems: syncQuestionItems(currentForm.questionCount, currentForm.marks, currentForm.topic, []).map((item, index) => ({
        ...item,
        type: index % 4 === 0 ? 'mcq' : index % 4 === 1 ? 'short' : index % 4 === 2 ? 'structured' : 'diagram',
        prompt: currentForm.topic
          ? index % 4 === 0
            ? `Choose the correct statement about ${currentForm.topic}.`
            : index % 4 === 3
              ? `Draw, label, or interpret a diagram for ${currentForm.topic}.`
              : `Answer question ${index + 1} about ${currentForm.topic}.`
          : item.prompt,
        options: index % 4 === 0 ? ['Option A', 'Option B', 'Option C', 'Option D'] : [],
        parts: index % 4 === 2 ? [{ label: 'a', prompt: 'State the key idea.', marks: 2, lines: 2 }, { label: 'b', prompt: 'Explain with one example.', marks: 3, lines: 2 }] : [],
        diagramSpace: index % 4 === 3,
        lines: index % 4 === 3 ? 1 : 4
      }))
    }));
  }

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
      ...initialForm,
      ...item,
      marks: Number(item.marks),
      questionCount: Number(item.questionCount),
      resourceIds: item.resourceIds || [],
      questionItems: syncQuestionItems(item.questionCount, item.marks, item.topic, item.questionItems || [])
    });
  }

  function applyTemplate(template) {
    const templateForm = {
      ...initialForm,
      ...template.payload,
      marks: Number(template.payload.marks ?? initialForm.marks),
      questionCount: Number(template.payload.questionCount ?? initialForm.questionCount),
      resourceIds: template.payload.resourceIds || []
    };

    setForm({
      ...templateForm,
      questionItems: syncQuestionItems(templateForm.questionCount, templateForm.marks, templateForm.topic, template.payload.questionItems || [])
    });
  }

  function saveCurrentTemplate() {
    if (!templateName.trim()) return;
    onSaveTemplate(templateName.trim(), normalize(form));
    setTemplateName('');
  }

  async function loadExportSpec(itemId) {
    const spec = await fetchJson(`/modules/worksheet-designer/${itemId}/export/spec`);
    setExportSpec(spec);
  }

  return (
    <section className="panel-stack">
      <div className="card split-card">
        <div>
          <h2>Worksheet Designer</h2>
          <p className="muted">The engine now understands MCQ, short, structured, and diagram questions. That means the editor finally matches the actual papers you want to produce instead of pretending every question is the same species.</p>
        </div>
        <span className="badge">{data.length} drafts</span>
      </div>

      <div className="card split-card align-center">
        <div>
          <p className="eyebrow">Templates</p>
          <h3>Reusable worksheet setups</h3>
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
              <p className="muted">{template.payload.format || 'Worksheet template'}</p>
              <div className="inline-actions">
                <button className="ghost-button" type="button" onClick={() => applyTemplate(template)}>Apply</button>
                <button className="danger-button" type="button" onClick={() => onDeleteTemplate(template.id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="card">
        <h3>{editingId ? 'Edit worksheet draft' : 'Create worksheet draft'}</h3>
        <form className="form-grid" onSubmit={handleSubmit}>
          <label className="full-span">
            <span>Title</span>
            <input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="CT 1 - Physics" required />
          </label>
          <label>
            <span>Class</span>
            <input value={form.className} onChange={(event) => setForm({ ...form, className: event.target.value })} placeholder="STD IX" required />
          </label>
          <label>
            <span>Topic</span>
            <input value={form.topic} onChange={(event) => setTopic(event.target.value)} placeholder="Electricity and Magnetism" required />
          </label>
          <label>
            <span>Format</span>
            <select value={form.format} onChange={(event) => setForm({ ...form, format: event.target.value })}>
              <option>O-Level structured</option>
              <option>Mixed worksheet</option>
              <option>MCQ + structured</option>
              <option>Practical investigation</option>
            </select>
          </label>
          <label>
            <span>Total marks</span>
            <input type="number" min="1" value={form.marks} onChange={(event) => setMarks(event.target.value)} required />
          </label>
          <label>
            <span>Duration</span>
            <input value={form.duration} onChange={(event) => setForm({ ...form, duration: event.target.value })} required />
          </label>
          <label>
            <span>Question count</span>
            <input type="number" min="1" max="20" value={form.questionCount} onChange={(event) => setQuestionCount(event.target.value)} required />
          </label>
          <label className="full-span">
            <span>Instructions</span>
            <textarea value={form.instructions} onChange={(event) => setForm({ ...form, instructions: event.target.value })} />
          </label>
          <div className="full-span">
            <ResourcePicker
              resources={resources}
              selectedIds={form.resourceIds}
              onChange={(resourceIds) => setForm({ ...form, resourceIds })}
              label="Worksheet resources"
              helperText="Attach notes, diagrams, or source files from the vault."
            />
          </div>

          <div className="full-span card question-editor-shell">
            <div className="section-header">
              <div>
                <p className="eyebrow">Question editor</p>
                <h3>Build the paper structure before export</h3>
              </div>
              <div className="inline-actions">
                <button className="ghost-button" type="button" onClick={autoFillQuestions}>Auto-fill prompts</button>
                <span className="badge">{form.questionItems.length} questions ready</span>
              </div>
            </div>
            <div className="question-grid">
              {form.questionItems.map((question, index) => (
                <div key={`question-${index + 1}`} className="question-card">
                  <div className="split-card">
                    <div>
                      <p className="eyebrow">Question {index + 1}</p>
                      <strong>{question.type || 'structured'}</strong>
                    </div>
                    <span className="badge">{question.marks} marks</span>
                  </div>
                  <label>
                    <span>Type</span>
                    <select value={question.type} onChange={(event) => updateQuestionItem(index, { type: event.target.value, options: [], parts: [] })}>
                      <option value="structured">Structured</option>
                      <option value="short">Short answer</option>
                      <option value="diagram">Diagram</option>
                      <option value="mcq">MCQ</option>
                    </select>
                  </label>
                  <label className="full-span">
                    <span>Prompt</span>
                    <textarea value={question.prompt} onChange={(event) => updateQuestionItem(index, { prompt: event.target.value })} />
                  </label>
                  <div className="question-card-meta">
                    <label>
                      <span>Marks</span>
                      <input type="number" min="1" max="100" value={question.marks} onChange={(event) => updateQuestionItem(index, { marks: Number(event.target.value) })} />
                    </label>
                    <label>
                      <span>Answer lines</span>
                      <input type="number" min="0" max="20" value={question.lines} onChange={(event) => updateQuestionItem(index, { lines: Number(event.target.value) })} />
                    </label>
                    <label className="question-toggle">
                      <input type="checkbox" checked={question.diagramSpace} onChange={(event) => updateQuestionItem(index, { diagramSpace: event.target.checked })} />
                      <span>Include diagram space</span>
                    </label>
                  </div>

                  {question.type === 'mcq' && (
                    <label className="full-span">
                      <span>Options</span>
                      <textarea
                        value={(question.options || []).join('\n')}
                        onChange={(event) => updateQuestionItem(index, { options: event.target.value.split('\n').map((item) => item.trim()).filter(Boolean) })}
                        placeholder={'Option A\nOption B\nOption C\nOption D'}
                      />
                    </label>
                  )}

                  {question.type === 'structured' && (
                    <div className="structured-parts">
                      <div className="split-card align-center">
                        <strong>Structured parts</strong>
                        <button className="ghost-button" type="button" onClick={() => addStructuredPart(index)}>Add part</button>
                      </div>
                      {(question.parts || []).map((part, partIndex) => (
                        <div key={`${question.number}-part-${partIndex}`} className="structured-part-card">
                          <label>
                            <span>Label</span>
                            <input value={part.label} onChange={(event) => updateQuestionPart(index, partIndex, { label: event.target.value })} />
                          </label>
                          <label>
                            <span>Marks</span>
                            <input type="number" min="1" max="100" value={part.marks} onChange={(event) => updateQuestionPart(index, partIndex, { marks: Number(event.target.value) })} />
                          </label>
                          <label>
                            <span>Lines</span>
                            <input type="number" min="0" max="20" value={part.lines} onChange={(event) => updateQuestionPart(index, partIndex, { lines: Number(event.target.value) })} />
                          </label>
                          <label className="full-span">
                            <span>Part prompt</span>
                            <textarea value={part.prompt} onChange={(event) => updateQuestionPart(index, partIndex, { prompt: event.target.value })} />
                          </label>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="full-span form-actions">
            <button className="primary-button" type="submit">{editingId ? 'Update worksheet draft' : 'Save worksheet draft'}</button>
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
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search title, class, topic, format..." />
        </div>
      </div>

      {exportSpec && (
        <div className="card">
          <div className="section-header">
            <div>
              <p className="eyebrow">Export spec</p>
              <h3>DOCX/PDF export specification</h3>
            </div>
            <button className="ghost-button" onClick={() => setExportSpec(null)}>Clear</button>
          </div>
          <pre className="code-block">{JSON.stringify(exportSpec, null, 2)}</pre>
        </div>
      )}

      <div className="card list-card">
        {filteredData.map((item) => (
          <div key={item.id} className="item-card">
            <div className="item-card-header">
              <div>
                <strong>{item.title}</strong>
                <p className="muted">{item.className} | {item.topic} | {item.format}{item.generatedFromLessonId ? ' | Auto-from lesson' : ''}</p>
              </div>
              <div className="inline-actions">
                <button className="ghost-button" onClick={() => handleEdit(item)}>Edit</button>
                <button className="ghost-button" onClick={() => loadExportSpec(item.id)}>Export spec</button>
                <a className="ghost-button link-button" href={getApiUrl(`/modules/worksheet-designer/${item.id}/export/preview`)} target="_blank" rel="noreferrer">Preview</a>
                <a className="ghost-button link-button" href={getApiUrl(`/modules/worksheet-designer/${item.id}/export/docx`)} target="_blank" rel="noreferrer">DOCX</a>
                <a className="ghost-button link-button" href={getApiUrl(`/modules/worksheet-designer/${item.id}/export/pdf`)} target="_blank" rel="noreferrer">PDF</a>
                <button className="danger-button" onClick={() => onDelete(item.id)}>Delete</button>
              </div>
            </div>
            <p><strong>Paper setup:</strong> {item.marks} marks | {item.duration} | {item.questionCount} questions</p>
            <p><strong>Instructions:</strong> {item.instructions}</p>
            <p><strong>Question items:</strong> {(item.questionItems || []).length ? item.questionItems.map((question) => `Q${question.number}: ${question.type}`).join(', ') : 'Auto-generated on export'}</p>
            {item.resourceIds?.length ? (
              <p><strong>Resources:</strong> {item.resourceIds.map((resourceId) => resources.find((resource) => resource.id === resourceId)?.title || resourceId).join(', ')}</p>
            ) : null}
          </div>
        ))}
        {!filteredData.length && <p className="muted">No worksheet drafts match that search.</p>}
      </div>
    </section>
  );
}
