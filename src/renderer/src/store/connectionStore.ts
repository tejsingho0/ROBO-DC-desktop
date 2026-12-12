
import { create } from 'zustand'
import type { ConnectionStatus } from '../types'

interface ConnectionState {
  wifi: ConnectionStatus
  device: ConnectionStatus
  message: string

  setWifi: (status: ConnectionStatus) => void
  setDevice: (status: ConnectionStatus) => void
  setMessage: (message: string) => void
}

export const useConnectionStore = create<ConnectionState>((set) => ({
  wifi: 'disconnected',
  device: 'disconnected',
  message: '',

  setWifi: (wifi) => set({ wifi }),
  setDevice: (device) => set({ device }),
  setMessage: (message) => set({ message })
}))
