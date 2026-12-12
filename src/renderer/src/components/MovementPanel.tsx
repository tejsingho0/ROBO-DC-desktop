import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react'
import { wifiService } from '../services/wifiService'
import { useControllerStore } from '../store/controllerStore'

function ControlButton({
  label,
  command,
  releaseCommand,
  children,
  danger = false
}: {
  label: string
  command: string
  releaseCommand?: string
  children: React.ReactNode
  danger?: boolean
}): React.JSX.Element {
  const handlePress = (): void => {
    void wifiService.sendCommand(command)
  }

  const handleRelease = (): void => {
    if (releaseCommand) {
      void wifiService.sendCommand(releaseCommand)
    }
  }

  return (
    <button
      type="button"
      aria-label={label}
      className={`movement-button ${danger ? 'stop-button' : ''}`}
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
  const controls = useControllerStore((state) => state.movementControls)
  const stopCommand = controls.stop.command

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
            <ControlButton
              label={controls.forward.label}
              command={controls.forward.command}
              releaseCommand={stopCommand}
            >
              <ArrowUp />
            </ControlButton>
          </div>

          <div className="dpad-row">
            <ControlButton
              label={controls.left.label}
              command={controls.left.command}
              releaseCommand={stopCommand}
            >
              <ArrowLeft />
            </ControlButton>

            <ControlButton label={controls.stop.label} command={stopCommand} danger>
              <span className="stop-symbol">■</span>
            </ControlButton>

            <ControlButton
              label={controls.right.label}
              command={controls.right.command}
              releaseCommand={stopCommand}
            >
              <ArrowRight />
            </ControlButton>
          </div>

          <div className="dpad-row">
            <ControlButton
              label={controls.backward.label}
              command={controls.backward.command}
              releaseCommand={stopCommand}
            >
              <ArrowDown />
            </ControlButton>
          </div>
        </div>
      </div>
    </section>
  )
}
