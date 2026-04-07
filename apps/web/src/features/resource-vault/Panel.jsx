import { useMemo, useState } from 'react';
import { getUploadUrl } from '../../utils/api.js';

const initialForm = {
  title: '',
  tags: '',
  moduleLinks: '',
  linkedToText: ''
};

function stringifyLinkedTo(linkedTo = []) {
  return linkedTo.map((item) => `${item.type}:${item.id}`).join(', ');
}

function parseLinkedTo(text) {
  if (!text.trim()) return [];

  return text
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
    .map((item) => {
      const [type, id] = item.split(':');
      return { type: (type || '').trim(), id: (id || '').trim() };
    })
    .filter((item) => item.type && item.id);
}

export default function ResourceVaultPanel({ data, onUpdate, onDelete, onUpload }) {
  const [form, setForm] = useState(initialForm);
  const [selectedFile, setSelectedFile] = useState(null);
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState(null);

  const filteredData = useMemo(() => data.filter((item) => {
    const haystack = [
      item.title,
      item.originalName,
      item.previewKind,
      ...(item.tags || []),
      ...(item.moduleLinks || []),
      ...(item.linkedTo || []).map((link) => `${link.type} ${link.id}`)
    ].join(' ').toLowerCase();

    return haystack.includes(search.toLowerCase());
  }), [data, search]);

  function resetForm() {
    setForm(initialForm);
    setSelectedFile(null);
    setEditingId(null);
  }

  function handleUpload(event) {
    event.preventDefault();
    if (!selectedFile) return;

    const uploadData = new FormData();
    uploadData.set('file', selectedFile);
    uploadData.set('title', form.title);
    uploadData.set('tags', form.tags);
    uploadData.set('moduleLinks', form.moduleLinks);
    uploadData.set('linkedTo', JSON.stringify(parseLinkedTo(form.linkedToText)));
    onUpload(uploadData);
    resetForm();
  }

  function handleEdit(item) {
    setEditingId(item.id);
    setForm({
      title: item.title || '',
      tags: (item.tags || []).join(', '),
      moduleLinks: (item.moduleLinks || []).join(', '),
      linkedToText: stringifyLinkedTo(item.linkedTo || [])
    });
    setSelectedFile(null);
  }

  function handleMetadataSave(event) {
    event.preventDefault();
    if (!editingId) return;

    onUpdate(editingId, {
      title: form.title,
      tags: form.tags,
      moduleLinks: form.moduleLinks,
      linkedTo: parseLinkedTo(form.linkedToText)
    });
    resetForm();
  }

  return (
    <section className="panel-stack">
      <div className="card split-card">
        <div>
          <h2>Resource Vault</h2>
          <p className="muted">Resources now track where they belong, not just which module vaguely waved at them. Attach files to lesson steps, worksheet questions, and previews without losing the plot.</p>
        </div>
        <span className="badge">{data.length} resources</span>
      </div>

      <div className="card">
        <h3>{editingId ? 'Edit resource metadata' : 'Upload a resource'}</h3>
        <form className="form-grid" onSubmit={editingId ? handleMetadataSave : handleUpload}>
          <label className="full-span">
            <span>Title</span>
            <input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="Pendulum lab sheet" />
          </label>
          <label className="full-span">
            <span>Tags</span>
            <input value={form.tags} onChange={(event) => setForm({ ...form, tags: event.target.value })} placeholder="science, worksheet, std-vi" />
          </label>
          <label className="full-span">
            <span>Module links</span>
            <input value={form.moduleLinks} onChange={(event) => setForm({ ...form, moduleLinks: event.target.value })} placeholder="lesson-planner, worksheet-designer" />
          </label>
          <label className="full-span">
            <span>Attachment targets</span>
            <input
              value={form.linkedToText}
              onChange={(event) => setForm({ ...form, linkedToText: event.target.value })}
              placeholder="lesson-step:step-1, worksheet-question:question-2"
            />
          </label>
          {!editingId && (
            <label className="full-span">
              <span>File</span>
              <input type="file" onChange={(event) => setSelectedFile(event.target.files?.[0] || null)} required />
            </label>
          )}
          <div className="full-span form-actions">
            <button className="primary-button" type="submit">{editingId ? 'Save metadata' : 'Upload resource'}</button>
            {editingId && <button className="ghost-button" type="button" onClick={resetForm}>Cancel edit</button>}
          </div>
        </form>
      </div>

      <div className="card">
        <div className="toolbar-row">
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search title, file name, tags, links, or preview kind..." />
        </div>
      </div>

      <div className="card list-card">
        {filteredData.map((item) => (
          <div key={item.id} className="item-card">
            <div className="item-card-header">
              <div>
                <strong>{item.title}</strong>
                <p className="muted">{item.originalName} | {item.mimeType} | {item.previewKind}</p>
              </div>
              <div className="inline-actions">
                {item.path && (
                  <a className="ghost-button link-button" href={getUploadUrl(item.path)} target="_blank" rel="noreferrer">
                    Open file
                  </a>
                )}
                <button className="ghost-button" onClick={() => handleEdit(item)}>Edit</button>
                <button className="danger-button" onClick={() => onDelete(item.id)}>Delete</button>
              </div>
            </div>
            <p><strong>Tags:</strong> {(item.tags || []).join(', ') || 'None'}</p>
            <p><strong>Linked modules:</strong> {(item.moduleLinks || []).join(', ') || 'None'}</p>
            <p><strong>Attached to:</strong> {item.linkedTo?.length ? stringifyLinkedTo(item.linkedTo) : 'None yet'}</p>
            <p><strong>Size:</strong> {item.sizeBytes ? `${Math.max(1, Math.round(item.sizeBytes / 1024))} KB` : 'Unknown'}</p>
          </div>
        ))}
        {!filteredData.length && <p className="muted">No resources match that search.</p>}
      </div>
    </section>
  );
}
