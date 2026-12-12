import { useState } from 'react'
import { ArrowLeft, Pencil, Plus, Save, Trash2 } from 'lucide-react'
import {
  movementButtonIds,
  type MovementButtonConfigs,
  type MovementButtonId,
  useControllerStore
} from '../store/controllerStore'
import type { CustomCommand } from '../types'
import CommandModal from './CommandModal'

interface SettingsScreenProps {
  onBack: () => void
}

const movementLabels: Record<MovementButtonId, string> = {
  forward: 'Forward',
  left: 'Left',
  stop: 'Stop',
  right: 'Right',
  backward: 'Backward'
}

export default function SettingsScreen({ onBack }: SettingsScreenProps): React.JSX.Element {
  const controls = useControllerStore((state) => state.movementControls)
  const setControls = useControllerStore((state) => state.setMovementControls)
  const customButtons = useControllerStore((state) => state.buttons)
  const addButton = useControllerStore((state) => state.addButton)
  const updateButton = useControllerStore((state) => state.updateButton)
  const deleteButton = useControllerStore((state) => state.deleteButton)
  const [editingMovement, setEditingMovement] = useState(false)
  const [editingCustom, setEditingCustom] = useState(false)
  const [editingMovementId, setEditingMovementId] = useState<MovementButtonId | null>(null)
  const [editingCustomCommand, setEditingCustomCommand] = useState<CustomCommand | null>(null)
  const [showAddCustomModal, setShowAddCustomModal] = useState(false)
  const [draftControls, setDraftControls] = useState<MovementButtonConfigs>(() =>
    structuredClone(controls)
  )
  const [validationMessage, setValidationMessage] = useState('')

  const editingCommand: CustomCommand | null = editingMovementId
    ? {
        id: editingMovementId,
        title: draftControls[editingMovementId].label,
        command: draftControls[editingMovementId].command,
        color: '#0ea5e9'
      }
    : null

  const usedCommands = movementButtonIds
    .filter((id) => id !== editingMovementId)
    .map((id) => draftControls[id].command)
    .concat(customButtons.map((button) => button.command))

  const usedCustomCommands = customButtons
    .filter((button) => button.id !== editingCustomCommand?.id)
    .map((button) => button.command)
    .concat(movementButtonIds.map((id) => controls[id].command))

  const saveMovementCommand = (command: CustomCommand): void => {
    if (!editingMovementId) return

    setDraftControls((current) => ({
      ...current,
      [editingMovementId]: {
        label: command.title,
        command: command.command
      }
    }))
    setEditingMovementId(null)
    setValidationMessage('')
  }

  const saveCustomCommand = (command: CustomCommand): void => {
    if (editingCustomCommand) {
      updateButton(command.id, command)
    } else {
      addButton(command)
    }

    setEditingCustomCommand(null)
    setShowAddCustomModal(false)
    // setEditingCustom(false)
  }

  const handleDeleteCustomCommand = (command: CustomCommand): void => {
    if (window.confirm(`Delete the "${command.title}" command?`)) {
      deleteButton(command.id)
    }
  }

  const saveMovementControls = (): void => {
    const used = new Set(customButtons.map((button) => button.command))
    const invalidControl = movementButtonIds.find((id) => {
      const control = draftControls[id]
      const command = control.command.trim()

      if (!control.label.trim() || !/^[A-Za-z]$/.test(command) || used.has(command)) {
        return true
      }

      used.add(command)
      return false
    })

    if (invalidControl) {
      setValidationMessage('Each control needs a name and a unique single-letter command value.')
      return
    }

    const normalizedControls = movementButtonIds.reduce<MovementButtonConfigs>(
      (normalized, id) => {
        normalized[id] = {
          label: draftControls[id].label.trim(),
          command: draftControls[id].command.trim()
        }
        return normalized
      },
      { ...draftControls }
    )

    setControls(normalizedControls)
    setDraftControls(normalizedControls)
    setValidationMessage('')
    setEditingMovement(false)
  }

  return (
    <section className="settings-screen panel">
      <div className="settings-heading">
        <div>
          <button
            className="secondary-button settings-back"
            onClick={() => {
              if (editingMovement || editingCustom) {
                setEditingMovement(false)
                setEditingCustom(false)
                setEditingMovementId(null)
                setEditingCustomCommand(null)
                setShowAddCustomModal(false)
                setDraftControls(structuredClone(controls))
                setValidationMessage('')
              } else {
                onBack()
              }
            }}
            type="button"
          >
            <ArrowLeft size={16} />
            Back
          </button>

          <h2>Settings</h2>
        </div>
      </div>

      <div className="movement-settings-layout">
        <div className="movement-preview">
          <button
            className="secondary-button movement-controls-choice"
            onClick={() => {
              setDraftControls(structuredClone(controls))
              setEditingMovement(true)
              setEditingCustom(false)
              setEditingCustomCommand(null)
              setShowAddCustomModal(false)
            }}
            type="button"
            aria-expanded={editingMovement}
            aria-controls="movement-control-editor"
          >
            Movement Controls
          </button>

          <button
            className="secondary-button movement-controls-choice"
            onClick={() => {
              setEditingMovement(false)
              setEditingCustom(true)
              setEditingMovementId(null)
              setShowAddCustomModal(false)
            }}
            type="button"
            aria-expanded={editingCustom}
            aria-controls="custom-control-editor"
          >
            Custom Controls
          </button>
        </div>

        {editingMovement && (
          <div className="settings-card movement-settings-card" id="movement-control-editor">
            <div className="movement-edit-grid">
              {movementButtonIds.map((id) => (
                <div className="movement-edit-row" key={id}>
                  <div className="movement-edit-details">
                    <h3>{movementLabels[id]}</h3>
                    <strong>{draftControls[id].label}</strong>
                    <span>Command: {draftControls[id].command}</span>
                  </div>
                  <button
                    className="secondary-button"
                    onClick={() => setEditingMovementId(id)}
                    type="button"
                  >
                    <Pencil size={15} />
                    Edit
                  </button>
                </div>
              ))}
            </div>

            <div className="settings-card-actions">
              {validationMessage && (
                <span className="settings-error" role="alert">
                  {validationMessage}
                </span>
              )}
              <button className="primary-button" onClick={saveMovementControls} type="button">
                <Save size={16} />
                Save Controls
              </button>
            </div>
          </div>
        )}

        {editingCustom && (
          <div className="settings-card movement-settings-card" id="custom-control-editor">
            {customButtons.length === 0 ? (
              <p className="custom-controls-empty">No custom controls have been added.</p>
            ) : (
              <div className="movement-edit-grid">
                {customButtons.map((command) => (
                  <div className="movement-edit-row" key={command.id}>
                    <div className="movement-edit-details">
                      <h3>{command.title}</h3>
                      <span>Command: {command.command}</span>
                    </div>
                    <div className="custom-control-actions">
                      <button
                        className="secondary-button"
                        onClick={() => setEditingCustomCommand(command)}
                        type="button"
                        aria-label={`Edit ${command.title}`}
                      >
                        <Pencil size={15} />
                        Edit
                      </button>
                      <button
                        className="icon-button custom-control-delete"
                        onClick={() => handleDeleteCustomCommand(command)}
                        type="button"
                        aria-label={`Delete ${command.title}`}
                        title={`Delete ${command.title}`}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div className="settings-card-actions custom-controls-actions">
              
                <button
                  className="custom-controls-add"
                  onClick={() => setShowAddCustomModal(true)}
                  type="button"
                >
                  <Plus size={16} />
                  Add Custom Button
                </button>
              
              <button
                className="custom-controls-save"
                onClick={() => setEditingCustom(false)}
                type="button"
              >
                <Save size={16} />
                Save Controls
              </button>
            </div>
          </div>
        )}
      </div>

      {editingCommand && (
        <CommandModal
          command={editingCommand}
          usedCommands={usedCommands}
          showColorPicker={false}
          onClose={() => setEditingMovementId(null)}
          onSave={saveMovementCommand}
        />
      )}
      {(editingCustomCommand || showAddCustomModal) && (
        <CommandModal
          command={editingCustomCommand}
          usedCommands={usedCustomCommands}
          onClose={() => {
            setEditingCustomCommand(null)
            setShowAddCustomModal(false)
          }}
          onSave={saveCustomCommand}
        />
      )}
    </section>
  )
}
