export type MovementCommand = 'FORWARD' | 'BACKWARD' | 'LEFT' | 'RIGHT' | 'STOP' | 'EMERGENCY_STOP';

export interface CustomCommand {
  id: string
  title: string
  command: string
  color: string
}


export type ConnectionStatus =
  | 'connected'
  | 'connecting'
  | 'disconnected'

export interface RobotCommandResult {
  success: boolean
  message: string
}

export interface CustomCommand {
  id: string
  title: string
  command: string
  color: string
}
