
import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useControllerStore } from '../store/controllerStore';
import type { CustomCommand } from '../types';
import CommandModal from './CommandModal';

export default function CustomButtonGrid() {
  const { buttons, addButton, updateButton, deleteButton } =
    useControllerStore();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCommand, setEditingCommand] =
    useState<CustomCommand | null>(null);

  const openAddModal = () => {
    setEditingCommand(null);
    setModalOpen(true);
  };

  const openEditModal = (command: CustomCommand) => {
    setEditingCommand(command);
    setModalOpen(true);
  };

  const handleSave = (command: CustomCommand) => {
    if (editingCommand) {
      updateButton(command.id, command);
    } else {
      addButton(command);
    }

    setModalOpen(false);
    setEditingCommand(null);
  };

  const handleDelete = (command: CustomCommand) => {
    const confirmed = window.confirm(
      `Delete the "${command.title}" command?`
    );

    if (confirmed) {
      deleteButton(command.id);
    }
  };

  return (
    <section className="panel custom-panel">
      {/* Fixed Header */}
      <div className="panel-heading">
        <div>
          <h2>Custom Commands</h2>
          <p>Run your saved robot actions.</p>
        </div>
      </div>

      {/* Scrollable Commands */}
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
                onClick={() =>
                  void window.api.sendCommand(button.command)
                }
                title={`Execute ${button.command}`}
              >
                
                <strong>{button.title}</strong>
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

          {/* Add New Command Card */}
          <button
            className="add-command-card"
            onClick={openAddModal}
          >
            <Plus size={25} />
            <span>Add New Command</span>
          </button>
        </div>
      </div>

      {/* Add / Edit Modal */}
      <CommandModal
        isOpen={modalOpen}
        command={editingCommand}
        onClose={() => {
          setModalOpen(false);
          setEditingCommand(null);
        }}
        onSave={handleSave}
      />
    </section>
  );
}
