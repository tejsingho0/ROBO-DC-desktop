
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, OctagonX } from 'lucide-react';
import type { MovementCommand } from '../types';

function ControlButton({
  label,
  command,
  children,
  danger = false,
}: {
  label: string;
  command: MovementCommand;
  children: React.ReactNode;
  danger?: boolean;
}) {
  const handlePress = () => {
    void window.api.sendCommand(command);
  };

  const handleRelease = () => {
    if (command !== 'STOP' && command !== 'EMERGENCY_STOP') {
      void window.api.sendCommand('STOP');
    }
  };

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
  );
}

export default function MovementPanel() {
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
            <ControlButton label="FORWARD" command="FORWARD">
              <ArrowUp />
            </ControlButton>
          </div>

          <div className="dpad-row">
            <ControlButton label="LEFT" command="LEFT">
              <ArrowLeft />
            </ControlButton>

            <ControlButton label="STOP" command="STOP">
              <span className="stop-symbol">■</span>
            </ControlButton>

            <ControlButton label="RIGHT" command="RIGHT">
              <ArrowRight />
            </ControlButton>
          </div>

          <div className="dpad-row">
            <ControlButton label="BACKWARD" command="BACKWARD">
              <ArrowDown />
            </ControlButton>
          </div>
        </div>

        <button
          type="button"
          className="emergency-button"
          onClick={() => void window.api.sendCommand('EMERGENCY_STOP')}
        >
          <OctagonX size={20} />
          EMERGENCY STOP
        </button>
      </div>
    </section>
  );
}
