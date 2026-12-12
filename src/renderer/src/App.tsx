
import Header from './components/Header'
import ControlButton from './components/MovementPanel'
import CustomButtonGrid from './components/CustomButtonGrid'

export default function App(): React.JSX.Element {
  return (
    <main className="app">
      <Header />

      <div className="dashboard">
        <ControlButton />
        <CustomButtonGrid />
      </div>
    </main>
  )
}
