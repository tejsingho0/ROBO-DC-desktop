
import { Bluetooth, Wifi, Bot } from 'lucide-react';
import { useConnectionStore } from '../store/connectionStore';
import type { ConnectionStatus } from '../types';

function StatusIndicator({
  label,
  status,
}: {
  label: string;
  status: ConnectionStatus;
}) {
  const connected = status === 'connected';
  const connecting = status === 'connecting';

  return (
    <div className="status-item">
      <span
        className={`status-dot ${
          connected ? 'online' : connecting ? 'connecting' : 'offline'
        }`}
      />
      <span>{label}</span>
      <strong>
        {connected ? 'Connected' : connecting ? 'Connecting' : 'Offline'}
      </strong>
    </div>
  );
}

export default function Header() {
  const { bluetooth, wifi, device } = useConnectionStore();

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
        <button
          className="connection-button"
          onClick={() => window.api.openBluetoothSettings()}
          title="Open Bluetooth settings"
        >
          <Bluetooth size={17} />
          Bluetooth
        </button>

        <button
          className="connection-button"
          onClick={() => window.api.openWifiSettings()}
          title="Open Wi-Fi settings"
        >
          <Wifi size={17} />
          Wi-Fi
        </button>

        <div className="header-divider" />

        <StatusIndicator label="Bluetooth" status={bluetooth} />
        <StatusIndicator label="Wi-Fi" status={wifi} />
        <StatusIndicator label="Robot" status={device} />
      </div>
    </header>
  );
}
