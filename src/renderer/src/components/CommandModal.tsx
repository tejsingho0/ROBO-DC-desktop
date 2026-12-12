import { useState } from 'react'
import { X } from 'lucide-react'
import type { CustomCommand } from '../types'

interface CommandModalProps {
  command?: CustomCommand | null
  usedCommands: string[]
  onClose: () => void
  onSave: (command: CustomCommand) => void
}

const colors = ['#0ea5e9', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#64748b']
const commandLetters = [
  ...Array.from({ length: 26 }, (_, index) => String.fromCharCode(65 + index)),
  ...Array.from({ length: 26 }, (_, index) => String.fromCharCode(97 + index))
]

export default function CommandModal({
  command,
  usedCommands,
  onClose,
  onSave
}: CommandModalProps): React.JSX.Element {
  const [title, setTitle] = useState(command?.title ?? '')
  const [commandValue, setCommandValue] = useState(command?.command ?? '')
  const [color, setColor] = useState(command?.color ?? colors[0])

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>): void => {
    event.preventDefault()

    if (!title.trim() || !/^[A-Za-z]$/.test(commandValue) || usedCommands.includes(commandValue)) {
      return
    }

    onSave({
      id: command?.id ?? crypto.randomUUID(),
      title: title.trim(),
      command: commandValue,
      color
    })

    onClose()
  }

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
            <p>Assign one unique letter command to this button.</p>
          </div>

          <button type="button" className="icon-button" onClick={onClose} aria-label="Close modal">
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
          Command Value (A-Z, then a-z)
          <select
            value={commandValue}
            onChange={(event) => setCommandValue(event.target.value)}
            required
          >
            <option value="" disabled>
              Select a command
            </option>
            {commandLetters
              .filter((letter) => !usedCommands.includes(letter) || letter === command?.command)
              .map((letter) => (
                <option key={letter} value={letter}>
                  {letter}
                </option>
              ))}
          </select>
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
  )
}
