import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CustomCommand } from '../types'

interface ControllerState {
  buttons: CustomCommand[]
  addButton: (button: CustomCommand) => void
  updateButton: (id: string, updates: Partial<CustomCommand>) => void
  deleteButton: (id: string) => void
}

const commandValues = [
  ...Array.from({ length: 26 }, (_, index) => String.fromCharCode(65 + index)),
  ...Array.from({ length: 26 }, (_, index) => String.fromCharCode(97 + index))
].slice(0, 30)

const defaultButtons: CustomCommand[] = commandValues.map((command, index) => ({
  id: `led-${index + 1}`,
  title: `LED ${String(index + 1).padStart(2, '0')}`,
  command,
  color: ['#0ea5e9', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#64748b'][index % 6]
}))

const legacyDefaultTitles = new Set(['LIGHT ON', 'LIGHT OFF', 'BUZZER ON', 'BUZZER OFF'])

export const useControllerStore = create<ControllerState>()(
  persist(
    (set) => ({
      buttons: defaultButtons,

      addButton: (button) =>
        set((state) => ({
          buttons: state.buttons.length < 30 ? [...state.buttons, button] : state.buttons
        })),

      updateButton: (id, updates) =>
        set((state) => ({
          buttons: state.buttons.map((button) =>
            button.id === id ? { ...button, ...updates } : button
          )
        })),

      deleteButton: (id) =>
        set((state) => ({
          buttons: state.buttons.filter((button) => button.id !== id)
        }))
    }),
    {
      name: 'robo-dc-controller',
      version: 2,
      migrate: (persistedState) => {
        const persisted = persistedState as { buttons?: CustomCommand[] } | null
        const savedButtons = Array.isArray(persisted?.buttons) ? persisted.buttons : []
        const usedCommands = new Set<string>()
        const buttons = defaultButtons.map((defaultButton, index) => {
          const savedButton = savedButtons[index]
          if (!savedButton) {
            usedCommands.add(defaultButton.command)
            return defaultButton
          }

          let command =
            /^[A-Za-z]$/.test(savedButton.command) && !usedCommands.has(savedButton.command)
              ? savedButton.command
              : defaultButton.command
          if (usedCommands.has(command)) {
            command =
              commandValues.find((value) => !usedCommands.has(value)) ?? defaultButton.command
          }
          usedCommands.add(command)

          return {
            ...defaultButton,
            ...savedButton,
            title: legacyDefaultTitles.has(savedButton.title)
              ? defaultButton.title
              : savedButton.title,
            command
          }
        })

        return { buttons }
      }
    }
  )
)
