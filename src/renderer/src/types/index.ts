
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
