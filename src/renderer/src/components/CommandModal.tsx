
import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { CustomCommand } from '../types';

interface CommandModalProps {
  isOpen: boolean;
  command?: CustomCommand | null;
  onClose: () => void;
  onSave: (command: CustomCommand) => void;
}

const colors = [
  '#0ea5e9',
  '#8b5cf6',
  '#10b981',
  '#f59e0b',
  '#ef4444',
  '#64748b',
];

export default function CommandModal({
  isOpen,
  command,
  onClose,
  onSave,
}: CommandModalProps) {
  const [title, setTitle] = useState('');
  const [commandValue, setCommandValue] = useState('');
  const [color, setColor] = useState(colors[0]);

  useEffect(() => {
    if (isOpen) {
      setTitle(command?.title ?? '');
      setCommandValue(command?.command ?? '');
      setColor(command?.color ?? colors[0]);
    }
  }, [isOpen, command]);

  if (!isOpen) return null;

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!title.trim() || !commandValue.trim()) return;

    onSave({
      id: command?.id ?? crypto.randomUUID(),
      title: title.trim(),
      command: commandValue.trim(),
      color,
    });

    onClose();
  };

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <form
        className="command-modal"
        onSubmit={handleSubmit}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="modal-heading">
          <div>
            <h2>{command ? 'Edit Command' : 'Add Command'}</h2>
            <p>Configure a custom robot action.</p>
          </div>

          <button
            type="button"
            className="icon-button"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        <label>
          Button Name
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Example: LIGHT ON"
            maxLength={24}
            autoFocus
          />
        </label>

        <label>
          Command Value
          <input
            value={commandValue}
            onChange={(event) => setCommandValue(event.target.value)}
            placeholder="Example: LIGHT_ON"
            maxLength={64}
          />
        </label>

        <label>Button Color</label>
        <div className="color-options">
          {colors.map((item) => (
            <button
              key={item}
              type="button"
              className={`color-option ${color === item ? 'selected' : ''}`}
              style={{ backgroundColor: item }}
              onClick={() => setColor(item)}
              aria-label={`Select ${item}`}
            />
          ))}
        </div>

        <div className="modal-actions">
          <button type="button" className="secondary-button" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="primary-button">
            {command ? 'Save Changes' : 'Add Command'}
          </button>
        </div>
      </form>
    </div>
  );
}
