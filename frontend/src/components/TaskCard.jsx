import { useEffect, useState } from 'react';
import { CATEGORY_OPTIONS, PRIORITY_OPTIONS } from '../lib/taskReducer.js';

const isValidType = (file) => file.type.startsWith('image/') || file.type === 'application/pdf';

const readAsDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });

const toAttachment = async (file) => {
  const url = await readAsDataUrl(file);
  return {
    id: crypto.randomUUID(),
    name: file.name,
    type: file.type,
    size: file.size,
    url,
  };
};

export default function TaskCard({ task, onUpdate, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState({
    title: task.title,
    description: task.description,
    priority: task.priority,
    category: task.category,
  });
  const [error, setError] = useState('');

  useEffect(() => {
    setDraft({
      title: task.title,
      description: task.description,
      priority: task.priority,
      category: task.category,
    });
  }, [task.title, task.description, task.priority, task.category]);

  const handleDragStart = (event) => {
    event.dataTransfer.setData('text/plain', task.id);
  };

  const handleSave = () => {
    if (!draft.title.trim()) {
      setError('Title is required.');
      return;
    }
    onUpdate({ id: task.id, ...draft });
    setIsEditing(false);
    setError('');
  };

  const handleAddFiles = async (event) => {
    const files = Array.from(event.target.files || []);
    if (files.length === 0) return;

    const invalid = files.filter((file) => !isValidType(file));
    if (invalid.length > 0) {
      setError('Only images and PDF files are supported.');
      event.target.value = '';
      return;
    }

    const next = [];
    for (const file of files) {
      next.push(await toAttachment(file));
    }

    onUpdate({ id: task.id, attachments: [...task.attachments, ...next] });
    setError('');
    event.target.value = '';
  };

  return (
    <article
      className="task-card"
      draggable
      onDragStart={handleDragStart}
      data-testid="task-card"
      data-task-id={task.id}
    >
      <div className="task-meta">
        <span className={`pill priority-${task.priority.toLowerCase()}`}>{task.priority}</span>
        <span className="pill category">{task.category}</span>
      </div>

      {isEditing ? (
        <div className="task-edit">
          <input
            type="text"
            value={draft.title}
            onChange={(event) => setDraft({ ...draft, title: event.target.value })}
          />
          <textarea
            rows="3"
            value={draft.description}
            onChange={(event) => setDraft({ ...draft, description: event.target.value })}
          />
          <div className="form-row">
            <select
              value={draft.priority}
              onChange={(event) => setDraft({ ...draft, priority: event.target.value })}
            >
              {PRIORITY_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            <select
              value={draft.category}
              onChange={(event) => setDraft({ ...draft, category: event.target.value })}
            >
              {CATEGORY_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
          <label className="file-field small">
            Add Attachment
            <input type="file" accept="image/*,.pdf" multiple onChange={handleAddFiles} />
          </label>
          {error && <p className="form-error">{error}</p>}
          <div className="card-actions">
            <button type="button" className="ghost-btn" onClick={() => setIsEditing(false)}>
              Cancel
            </button>
            <button type="button" className="primary-btn" onClick={handleSave}>
              Save
            </button>
          </div>
        </div>
      ) : (
        <>
          <h3>{task.title}</h3>
          {task.description && <p className="task-desc">{task.description}</p>}

          {task.attachments.length > 0 && (
            <div className="attachment-list">
              {task.attachments.map((file) => (
                <div key={file.id} className="attachment-item">
                  {file.type?.startsWith('image/') ? (
                    <img src={file.url} alt={file.name} />
                  ) : (
                    <div className="file-icon">PDF</div>
                  )}
                  <a href={file.url} target="_blank" rel="noreferrer">
                    {file.name}
                  </a>
                </div>
              ))}
            </div>
          )}

          <div className="card-actions">
            <button type="button" className="ghost-btn" onClick={() => setIsEditing(true)}>
              Edit
            </button>
            <button type="button" className="danger-btn" onClick={() => onDelete(task.id)}>
              Delete
            </button>
          </div>
        </>
      )}
    </article>
  );
}
