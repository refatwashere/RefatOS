import { useMemo, useState } from 'react';

export default function ResourcePicker({ resources = [], selectedIds = [], onChange, label = 'Linked resources', helperText = 'Attach supporting files from the Resource Vault.' }) {
  const [search, setSearch] = useState('');

  const filteredResources = useMemo(() => resources.filter((item) => {
    const haystack = [
      item.title,
      item.originalName,
      ...(item.tags || []),
      ...(item.moduleLinks || [])
    ].join(' ').toLowerCase();

    return haystack.includes(search.toLowerCase());
  }), [resources, search]);

  const selectedResources = resources.filter((item) => selectedIds.includes(item.id));

  function toggleResource(resourceId) {
    if (selectedIds.includes(resourceId)) {
      onChange(selectedIds.filter((id) => id !== resourceId));
      return;
    }

    onChange([...selectedIds, resourceId]);
  }

  return (
    <div className="resource-picker">
      <div className="resource-picker-head">
        <div>
          <span>{label}</span>
          <p className="muted tiny-text">{helperText}</p>
        </div>
        <span className="badge">{selectedIds.length} selected</span>
      </div>

      {resources.length > 0 ? (
        <>
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search vault resources by title, tag, or file name..."
          />
          {selectedResources.length > 0 && (
            <div className="selection-chip-row">
              {selectedResources.map((item) => (
                <button
                  key={item.id}
                  className="selection-chip"
                  type="button"
                  onClick={() => toggleResource(item.id)}
                >
                  {item.title}
                </button>
              ))}
            </div>
          )}
          <div className="picker-list">
            {filteredResources.map((item) => (
              <label key={item.id} className="picker-item">
                <input
                  type="checkbox"
                  checked={selectedIds.includes(item.id)}
                  onChange={() => toggleResource(item.id)}
                />
                <div>
                  <strong>{item.title}</strong>
                  <p className="muted tiny-text">
                    {item.originalName} {item.tags?.length ? `| ${item.tags.join(', ')}` : ''} {item.previewKind ? `| ${item.previewKind}` : ''}
                  </p>
                  {item.linkedTo?.length ? <p className="muted tiny-text">Attached: {item.linkedTo.map((link) => `${link.type}:${link.id}`).join(', ')}</p> : null}
                </div>
              </label>
            ))}
            {!filteredResources.length && <p className="muted tiny-text">No resources match that search.</p>}
          </div>
        </>
      ) : (
        <p className="muted tiny-text">No vault resources yet. Upload files in Resource Vault and they will appear here.</p>
      )}
    </div>
  );
}
