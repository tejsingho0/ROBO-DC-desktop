
import { useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useControllerStore } from '../store/controllerStore'
import type { CustomCommand } from '../types'
import CommandModal from './CommandModal'
import { wifiService } from '../services/wifiService'

export default function CustomButtonGrid(): React.JSX.Element {
  const {
    buttons,
    addButton,
    updateButton,
    deleteButton
  } = useControllerStore()

  const [modalOpen, setModalOpen] = useState(false)
  const [editingCommand, setEditingCommand] =
    useState<CustomCommand | null>(null)

  const [sendingId, setSendingId] = useState<string | null>(null)

  const usedCommands = buttons
    .filter((button) => button.id !== editingCommand?.id)
    .map((button) => button.command)

  const openAddModal = (): void => {
    setEditingCommand(null)
    setModalOpen(true)
  }

  const openEditModal = (command: CustomCommand): void => {
    setEditingCommand(command)
    setModalOpen(true)
  }

  const handleSave = (command: CustomCommand): void => {
    const value = command.command.trim()

    if (!/^[A-Za-z]$/.test(value)) {
      window.alert('Please enter exactly one letter from A-Z or a-z.')
      return
    }

    const normalizedCommand = {
      ...command,
      command: value
    }

    if (editingCommand) {
      updateButton(command.id, normalizedCommand)
    } else {
      addButton(normalizedCommand)
    }

    setModalOpen(false)
    setEditingCommand(null)
  }

  const handleDelete = (command: CustomCommand): void => {
    const confirmed = window.confirm(
      `Delete the "${command.title}" command?`
    )

    if (confirmed) {
      deleteButton(command.id)
    }
  }

  const handleRunCommand = async (
    command: CustomCommand
  ): Promise<void> => {
    if (sendingId) return

    setSendingId(command.id)

    try {
      const result = await wifiService.sendCommand(command.command)

      if (!result.success) {
        console.error(result.message)
      } else {
        console.log(
          `Command "${command.command}" sent successfully`
        )
      }
    } finally {
      setSendingId(null)
    }
  }

  return (
    <section className="panel custom-panel">
      <div className="panel-heading">
        <div>
          <h2>Custom Commands</h2>
          <p>Run your saved robot actions.</p>
        </div>
      </div>

      <div className="command-grid-scroll">
        <div className="command-grid">
          {buttons.map((button) => (
            <div className="command-card" key={button.id}>
              <div
                className="command-card-color"
                style={{ backgroundColor: button.color }}
              />

              <button
                className="command-run"
                onClick={() => void handleRunCommand(button)}
                disabled={sendingId !== null}
                title={`Send command ${button.command}`}
              >
                <strong>{button.title}</strong>
                <span>
                  {sendingId === button.id
                    ? 'Sending...'
                    : button.command}
                </span>
              </button>

              <div className="command-actions">
                <button
                  onClick={() => openEditModal(button)}
                  title="Edit command"
                  aria-label={`Edit ${button.title}`}
                >
                  <Pencil size={14} />
                </button>

                <button
                  onClick={() => handleDelete(button)}
                  title="Delete command"
                  aria-label={`Delete ${button.title}`}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}

          {buttons.length < 30 && (
            <button
              className="add-command-card"
              onClick={openAddModal}
            >
              <Plus size={25} />
              <span>Add Command</span>
            </button>
          )}
        </div>
      </div>

      {modalOpen && (
        <CommandModal
          command={editingCommand}
          usedCommands={usedCommands}
          onClose={() => {
            setModalOpen(false)
            setEditingCommand(null)
          }}
          onSave={handleSave}
        />
      )}
    </section>
  )
}
