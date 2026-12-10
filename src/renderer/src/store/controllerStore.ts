
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CustomCommand } from '../types';

interface ControllerState {
  buttons: CustomCommand[];
  addButton: (button: CustomCommand) => void;
  updateButton: (id: string, updates: Partial<CustomCommand>) => void;
  deleteButton: (id: string) => void;
}

const defaultButtons: CustomCommand[] = [
  {
    id: '1',
    title: 'LIGHT ON',
    command: 'LIGHT_ON',
    color: '#0ea5e9',
  },
  {
    id: '2',
    title: 'LIGHT OFF',
    command: 'LIGHT_OFF',
    color: '#64748b',
  },
  {
    id: '3',
    title: 'BUZZER ON',
    command: 'BUZZER_ON',
    color: '#8b5cf6',
  },
  {
    id: '4',
    title: 'BUZZER OFF',
    command: 'BUZZER_OFF',
    color: '#64748b',
  },
];

export const useControllerStore = create<ControllerState>()(
  persist(
    (set) => ({
      buttons: defaultButtons,

      addButton: (button) =>
        set((state) => ({
          buttons: [...state.buttons, button],
        })),

      updateButton: (id, updates) =>
        set((state) => ({
          buttons: state.buttons.map((button) =>
            button.id === id ? { ...button, ...updates } : button
          ),
        })),

      deleteButton: (id) =>
        set((state) => ({
          buttons: state.buttons.filter((button) => button.id !== id),
        })),
    }),
    {
      name: 'robo-dc-controller',
    }
  )
);
