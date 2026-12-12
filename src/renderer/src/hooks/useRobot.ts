import { useCallback, useState } from 'react'

import { wifiService } from '../services/wifiService'

export function useRobot(): {
  connected: boolean
  loading: boolean
  lastCommand: string
  connect: () => Promise<{ connected: boolean; ip?: string; message: string }>
  sendCommand: (command: string) => Promise<RobotCommandResult>
  openWifiSettings: () => Promise<void>
} {
  const [connected, setConnected] = useState(false)
  const [loading, setLoading] = useState(false)
  const [lastCommand, setLastCommand] = useState('')

  const connect = useCallback(async () => {
    setLoading(true)

    try {
      const result = await wifiService.connectWifi()

      setConnected(result.connected)

      return result
    } catch (error) {
      setConnected(false)

      return {
        connected: false,
        message: error instanceof Error ? error.message : 'Connection failed'
      }
    } finally {
      setLoading(false)
    }
  }, [])

  const sendCommand = useCallback(
    async (command: string) => {
      if (!connected) {
        return {
          success: false,
          message: 'Robot is disconnected'
        }
      }

      try {
        const result = await wifiService.sendCommand(command)

        if (result.success) {
          setLastCommand(command)
        }

        return result
      } catch (error) {
        return {
          success: false,
          message: error instanceof Error ? error.message : 'Command failed'
        }
      }
    },
    [connected]
  )

  const openWifiSettings = (): Promise<void> => wifiService.openWifiSettings()

  return {
    connected,
    loading,
    lastCommand,
    connect,
    sendCommand,
    openWifiSettings
  }
}
