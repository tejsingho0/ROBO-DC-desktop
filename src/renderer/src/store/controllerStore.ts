import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CustomCommand } from '../types'

export const movementButtonIds = ['forward', 'left', 'stop', 'right', 'backward'] as const

export type MovementButtonId = (typeof movementButtonIds)[number]

export interface MovementButtonConfig {
  label: string
  command: string
}

export type MovementButtonConfigs = Record<MovementButtonId, MovementButtonConfig>

const defaultMovementControls: MovementButtonConfigs = {
  forward: { label: 'FORWARD', command: 'F' },
  left: { label: 'LEFT', command: 'L' },
  stop: { label: 'STOP', command: 'S' },
  right: { label: 'RIGHT', command: 'R' },
  backward: { label: 'BACKWARD', command: 'B' }
}
const legacyMovementStorageKey = 'robo-dc-movement-controls'

function isMovementButtonConfigs(value: unknown): value is MovementButtonConfigs {
  if (typeof value !== 'object' || value === null) return false

  return movementButtonIds.every((id) => {
    const config = (value as Record<string, unknown>)[id]

    return (
      typeof config === 'object' &&
      config !== null &&
      typeof (config as Record<string, unknown>).label === 'string' &&
      typeof (config as Record<string, unknown>).command === 'string'
    )
  })
}

function getLegacyMovementControls(): MovementButtonConfigs | undefined {
  const saved = localStorage.getItem(legacyMovementStorageKey)
  if (!saved) return undefined

  const persisted = JSON.parse(saved) as { state?: { controls?: unknown } }
  return isMovementButtonConfigs(persisted.state?.controls) ? persisted.state.controls : undefined
}
const initialMovementControls = getLegacyMovementControls() ?? defaultMovementControls

interface ControllerState {
  buttons: CustomCommand[]
  movementControls: MovementButtonConfigs
  addButton: (button: CustomCommand) => void
  updateButton: (id: string, updates: Partial<CustomCommand>) => void
  deleteButton: (id: string) => void
  setMovementControls: (controls: MovementButtonConfigs) => void
}

const commandValues = [
  ...Array.from({ length: 26 }, (_, index) => String.fromCharCode(65 + index)),
  ...Array.from({ length: 26 }, (_, index) => String.fromCharCode(97 + index))
].slice(0, 30)

const legacyDefaultTitles = new Set(['LIGHT ON', 'LIGHT OFF', 'BUZZER ON', 'BUZZER OFF'])
const isDummyButton = (button: CustomCommand): boolean =>
  (/^led-\d+$/.test(button.id) && /^LED \d{2}$/.test(button.title)) ||
  legacyDefaultTitles.has(button.title)

export const useControllerStore = create<ControllerState>()(
  persist(
    (set) => ({
      buttons: [],
      movementControls: initialMovementControls,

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
        })),

      setMovementControls: (movementControls) => set({ movementControls })
    }),
    {
      name: 'robo-dc-controller',
      version: 4,
      migrate: (persistedState) => {
        const persisted = persistedState as {
          buttons?: CustomCommand[]
          movementControls?: unknown
        } | null
        const savedButtons = Array.isArray(persisted?.buttons)
          ? persisted.buttons.filter((button) => !isDummyButton(button)).slice(0, 30)
          : []
        const usedCommands = new Set<string>()
        const buttons = savedButtons
          .map((button) => {
            const command =
              /^[A-Za-z]$/.test(button.command) && !usedCommands.has(button.command)
                ? button.command
                : commandValues.find((value) => !usedCommands.has(value))

            if (!command) return null

            usedCommands.add(command)
            return { ...button, command }
          })
          .filter((button): button is CustomCommand => button !== null)

        const savedMovementControls = isMovementButtonConfigs(persisted?.movementControls)
          ? persisted.movementControls
          : initialMovementControls

        return { buttons, movementControls: savedMovementControls }
      }
    }
  )
)
