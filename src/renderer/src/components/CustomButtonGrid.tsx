import { useState } from 'react'
import { useControllerStore } from '../store/controllerStore'
import { wifiService } from '../services/wifiService'

export default function CustomButtonGrid(): React.JSX.Element {
  const buttons = useControllerStore((state) => state.buttons)
  const [sendingId, setSendingId] = useState<string | null>(null)

  const handleRunCommand = async (command: (typeof buttons)[number]): Promise<void> => {
    if (sendingId) return

    setSendingId(command.id)

    try {
      const result = await wifiService.sendCommand(command.command)

      if (!result.success) {
        console.error(result.message)
      } else {
        console.log(`Command "${command.command}" sent successfully`)
      }
    } finally {
      setSendingId(null)
    }
  }

  return (
    <section className="panel custom-panel">
      <div className="panel-heading">
        <div>
          <h2>Custom Commands</h2>
          <p>Run your saved robot actions.</p>
        </div>
      </div>

      <div className="command-grid-scroll">
        <div className="command-grid">
          {buttons.map((button) => (
            <div className="command-card" key={button.id}>
              <div className="command-card-color" style={{ backgroundColor: button.color }} />

              <button
                className="command-run"
                onClick={() => void handleRunCommand(button)}
                disabled={sendingId !== null}
                title={`Send command ${button.command}`}
              >
                <strong>{button.title}</strong>
                <span>{sendingId === button.id ? 'Sending...' : button.command}</span>
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
