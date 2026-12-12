
import { useState } from 'react'
import { Bot, Power, Wifi, Unplug, Settings } from 'lucide-react'
import { useConnectionStore } from '../store/connectionStore'
import {
  DEFAULT_ROBOT_ADDRESS,
  ROBOT_ADDRESS_STORAGE_KEY,
  wifiService
} from '../services/wifiService'
import type { ConnectionStatus } from '../types'

function StatusIndicator({
  label,
  status
}: {
  label: string
  status: ConnectionStatus
}): React.JSX.Element {
  const connected = status === 'connected'
  const connecting = status === 'connecting'

  return (
    <div className="status-item">
      <span
        className={`status-dot ${
          connected ? 'online' : connecting ? 'connecting' : 'offline'
        }`}
      />

      <span>{label}</span>

      <strong>
        {connected
          ? 'Connected'
          : connecting
            ? 'Connecting'
            : 'Offline'}
      </strong>
    </div>
  )
}

export default function Header(): React.JSX.Element {
  const { wifi, device, message, setMessage } = useConnectionStore()

  const [loading, setLoading] = useState(false)

  const [robotAddress] = useState(
    () =>
      localStorage.getItem(ROBOT_ADDRESS_STORAGE_KEY) ??
      DEFAULT_ROBOT_ADDRESS
  )

  const isConnected = wifi === 'connected'

  const handleConnect = async (): Promise<void> => {
    try {
      setLoading(true)
      setMessage('Connecting to robot...')

      const result = await wifiService.connectWifi(robotAddress.trim())

      setMessage(result.message)
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'Unable to connect to robot'
      )
    } finally {
      setLoading(false)
    }
  }

  const handleDisconnect = async (): Promise<void> => {
    try {
      setLoading(true)

      const result = await wifiService.disconnectWifi()

      setMessage(result.message)
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'Unable to disconnect robot'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <header className="app-header">
      <div className="brand">
        <div className="brand-icon">
          <Bot size={25} />
        </div>

        <div>
          <h1>ROBO-DC</h1>
          <span>ROBOT CONTROL CENTER</span>
        </div>
      </div>

      <div className="header-status">
         {/* Settings Button */}
        <button
          className="connection-button settings-button"
          onClick={() => {
            window.dispatchEvent(new Event('open-settings'))
          }}
          title="Settings"
          aria-label="Open Settings"
        >
          <Settings size={17} />
        </button>
        <button
          className="connection-button"
          onClick={() => void wifiService.openWifiSettings()}
          title="Open computer Wi-Fi settings"
        >
          <Wifi size={17} />
          Wi-Fi Settings
        </button>

        {isConnected ? (
          <button
            className="connection-button disconnect-button"
            onClick={() => void handleDisconnect()}
            disabled={loading}
            title="Disconnect robot"
          >
            <Unplug size={17} />
            {loading ? 'Disconnecting...' : 'Disconnect'}
          </button>
        ) : (
          <button
            className="connection-button"
            onClick={() => void handleConnect()}
            disabled={loading}
            title="Connect to robot"
          >
            <Power size={17} />
            {loading ? 'Connecting...' : 'Connect Robot'}
          </button>
        )}

        <div className="header-divider" />

        {/* <StatusIndicator label="Wi-Fi" status={wifi} /> */}
        <StatusIndicator label="Robot" status={device} />
      </div>
    </header>
  )
}
