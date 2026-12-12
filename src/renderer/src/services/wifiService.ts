
import { useConnectionStore } from '../store/connectionStore'
import type { RobotCommandResult } from '../types'

export const DEFAULT_ROBOT_ADDRESS = '192.168.4.1'
export const ROBOT_ADDRESS_STORAGE_KEY = 'robo-dc-robot-address'

function getRobotAddress(): string {
  return (
    localStorage.getItem(ROBOT_ADDRESS_STORAGE_KEY) ??
    DEFAULT_ROBOT_ADDRESS
  )
}

// Validate one alphabet character without changing its case.
function prepareCommand(command: string): string {
  const payload = command.trim()

  if (!/^[A-Za-z]$/.test(payload)) {
    throw new Error(
      'Command must be exactly one letter (A-Z or a-z)'
    )
  }

  return payload
}

export const wifiService = {
  // Connect to the ESP8266 TCP server.
  // Your computer must already be connected to ROBO-DC Wi-Fi.
  connectWifi: async (address = getRobotAddress()) => {
    const store = useConnectionStore.getState()

    store.setWifi('connecting')
    store.setDevice('connecting')
    store.setMessage('Connecting to ROBO-DC...')

    try {
      const result = await window.api.connectWifi(address)

      const status = result.connected
        ? 'connected'
        : 'disconnected'

      const currentStore = useConnectionStore.getState()

      currentStore.setWifi(status)
      currentStore.setDevice(status)
      currentStore.setMessage(result.message)

      return result
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Unable to connect to robot'

      const currentStore = useConnectionStore.getState()

      currentStore.setWifi('disconnected')
      currentStore.setDevice('disconnected')
      currentStore.setMessage(message)

      throw error
    }
  },

  // Disconnect the active TCP connection.
  disconnectWifi: async () => {
    const store = useConnectionStore.getState()

    store.setMessage('Disconnecting robot...')

    try {
      const result = await window.api.disconnectWifi()

      const currentStore = useConnectionStore.getState()

      currentStore.setWifi('disconnected')
      currentStore.setDevice('disconnected')
      currentStore.setMessage(result.message)

      return result
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Unable to disconnect robot'

      useConnectionStore.getState().setMessage(message)

      throw error
    }
  },

  // Send a single command character to Arduino Mega
  // through the ESP8266 TCP connection.
  sendCommand: async (
    command: string
  ): Promise<RobotCommandResult> => {
    let payload: string

    try {
      payload = prepareCommand(command)
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Invalid robot command'

      useConnectionStore.getState().setMessage(message)

      return {
        success: false,
        message
      }
    }

    const store = useConnectionStore.getState()

    if (store.wifi !== 'connected') {
      const message = 'Robot is disconnected. Connect to ROBO-DC first.'

      store.setMessage(message)

      return {
        success: false,
        message
      }
    }

    try {
      const result = await window.api.sendWifiCommand(
        payload,
        getRobotAddress()
      )

      const currentStore = useConnectionStore.getState()

      currentStore.setMessage(result.message)

      if (!result.success) {
        currentStore.setWifi('disconnected')
        currentStore.setDevice('disconnected')
      }

      return result
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Command sending failed'

      const currentStore = useConnectionStore.getState()

      currentStore.setWifi('disconnected')
      currentStore.setDevice('disconnected')
      currentStore.setMessage(message)

      return {
        success: false,
        message
      }
    }
  },

  // Check whether the ESP8266 TCP server is reachable.
  getStatus: async () => {
    try {
      const result = await window.api.getStatus(getRobotAddress())

      const status = result.connected
        ? 'connected'
        : 'disconnected'

      const store = useConnectionStore.getState()

      store.setWifi(status)
      store.setDevice(status)

      if (result.message) {
        store.setMessage(result.message)
      }

      return result
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Unable to check robot status'

      const store = useConnectionStore.getState()

      store.setWifi('disconnected')
      store.setDevice('disconnected')
      store.setMessage(message)

      throw error
    }
  },

  // Open computer Wi-Fi settings.
  openWifiSettings: () => {
    return window.api.openWifiSettings()
  }
}
