
export type MovementCommand =
  | 'FORWARD'
  | 'BACKWARD'
  | 'LEFT'
  | 'RIGHT'
  | 'STOP'
  | 'EMERGENCY_STOP';

export interface CustomCommand {
  id: string;
  title: string;
  command: string;
  color: string;
}

export type ConnectionStatus = 'connected' | 'disconnected' | 'connecting';

export interface DesktopAPI {
  openBluetoothSettings: () => Promise<void>;
  openWifiSettings: () => Promise<void>;
  sendCommand: (command: string) => Promise<void>;
}

declare global {
  interface Window {
    api: DesktopAPI;
  }
}
