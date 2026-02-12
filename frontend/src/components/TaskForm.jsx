import { useState } from 'react';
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

export default function TaskForm({ onCreate }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [category, setCategory] = useState('Feature');
  const [attachments, setAttachments] = useState([]);
  const [error, setError] = useState('');

  const handleFiles = async (event) => {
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

    setAttachments((current) => [...current, ...next]);
    setError('');
    event.target.value = '';
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!title.trim()) {
      setError('Task title is required.');
      return;
    }

    onCreate({
      title,
      description,
      priority,
      category,
      attachments,
    });

    setTitle('');
    setDescription('');
    setPriority('Medium');
    setCategory('Feature');
    setAttachments([]);
    setError('');
  };

  return (
    <form className="task-form" onSubmit={handleSubmit} data-testid="task-form">
      <div className="form-header">
        <h2>Create Task</h2>
        <p>Capture work and sync instantly.</p>
      </div>

      <label>
        Title
        <input
          type="text"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Ship real-time updates"
          data-testid="task-title"
        />
      </label>

      <label>
        Description
        <textarea
          rows="3"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Optional details"
          data-testid="task-description"
        />
      </label>

      <div className="form-row">
        <label>
          Priority
          <select
            value={priority}
            onChange={(event) => setPriority(event.target.value)}
            data-testid="task-priority"
          >
            {PRIORITY_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>

        <label>
          Category
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            data-testid="task-category"
          >
            {CATEGORY_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="file-field">
        Attachments
        <input
          type="file"
          accept="image/*,.pdf"
          multiple
          onChange={handleFiles}
          data-testid="task-attachments"
        />
      </label>

      {attachments.length > 0 && (
        <div className="attachment-preview">
          {attachments.map((file) => (
            <div key={file.id} className="attachment-chip">
              {file.type.startsWith('image/') ? (
                <img src={file.url} alt={file.name} />
              ) : (
                <span className="file-icon">PDF</span>
              )}
              <span>{file.name}</span>
            </div>
          ))}
        </div>
      )}

      {error && <p className="form-error" data-testid="task-error">{error}</p>}

      <button type="submit" className="primary-btn" data-testid="task-submit">
        Add Task
      </button>
    </form>
  );
}
