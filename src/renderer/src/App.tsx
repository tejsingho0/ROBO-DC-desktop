import { useEffect, useState } from 'react'
import Header from './components/Header'
import ControlButton from './components/MovementPanel'
import CustomButtonGrid from './components/CustomButtonGrid'
import SettingsScreen from './components/SettingsScreen'

export default function App(): React.JSX.Element {
  const [screen, setScreen] = useState<'dashboard' | 'settings'>('dashboard')

  useEffect(() => {
    const openSettings = (): void => setScreen('settings')

    window.addEventListener('open-settings', openSettings)

    return () => window.removeEventListener('open-settings', openSettings)
  }, [])

  return (
    <main className="app">
      <Header />

      {screen === 'settings' ? (
        <SettingsScreen onBack={() => setScreen('dashboard')} />
      ) : (
        <div className="dashboard">
          <ControlButton />
          <CustomButtonGrid />
        </div>
      )}
    </main>
  )
}
