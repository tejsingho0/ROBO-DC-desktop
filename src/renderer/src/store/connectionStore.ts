
import { create } from 'zustand';
import type { ConnectionStatus } from '../types';

interface ConnectionState {
  bluetooth: ConnectionStatus;
  wifi: ConnectionStatus;
  device: ConnectionStatus;
}

export const useConnectionStore = create<ConnectionState>(() => ({
  bluetooth: 'disconnected',
  wifi: 'disconnected',
  device: 'disconnected',
}));
