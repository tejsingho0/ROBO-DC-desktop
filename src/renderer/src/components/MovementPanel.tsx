import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, OctagonX } from 'lucide-react'
import type { MovementCommand } from '../types'
import { wifiService } from '../services/wifiService'

function ControlButton({
  label,
  command,
  releaseCommand,
  children,
  danger = false
}: {
  label: string
  command: MovementCommand
  releaseCommand?: string
  children: React.ReactNode
  danger?: boolean
}): React.JSX.Element {
  const handlePress = (): void => {
    void wifiService.sendCommand(command)
  }

  const handleRelease = (): void => {
    if (command !== 'STOP' && command !== 'EMERGENCY_STOP') {
      void wifiService.sendCommand(releaseCommand ?? 'STOP')
    }
  }

  return (
    <button
      type="button"
      aria-label={label}
      className={`movement-button ${danger ? 'danger' : ''} ${
        command === 'STOP' ? 'stop-button' : ''
      }`}
      onPointerDown={handlePress}
      onPointerUp={handleRelease}
      onPointerLeave={handleRelease}
      onPointerCancel={handleRelease}
    >
      {children}
      <span>{label}</span>
    </button>
  )
}

export default function MovementPanel(): React.JSX.Element {
  return (
    <section className="panel movement-panel">
      <div className="panel-heading">
        <div>
          <h2>Movement Control</h2>
          <p>Use the directional controls to move your robot.</p>
        </div>
        <span className="panel-tag">MANUAL</span>
      </div>

      <div className="movement-area">
        <div className="dpad">
          <div className="dpad-row">
            <ControlButton label="FORWARD" command="FORWARD" releaseCommand="STOP_FORWARD">
              <ArrowUp />
            </ControlButton>
          </div>

          <div className="dpad-row">
            <ControlButton label="LEFT" command="LEFT" releaseCommand="STOP_LEFT">
              <ArrowLeft />
            </ControlButton>

            <ControlButton label="STOP" command="STOP">
              <span className="stop-symbol">■</span>
            </ControlButton>

            <ControlButton label="RIGHT" command="RIGHT" releaseCommand="STOP_RIGHT">
              <ArrowRight />
            </ControlButton>
          </div>

          <div className="dpad-row">
            <ControlButton label="BACKWARD" command="BACKWARD" releaseCommand="STOP_BACKWARD">
              <ArrowDown />
            </ControlButton>
          </div>
        </div>
      </div>
    </section>
  )
}
