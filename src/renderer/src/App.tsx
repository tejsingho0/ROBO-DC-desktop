
import Header from './components/Header';
import MovementPanel from './components/MovementPanel';
import CustomButtonGrid from './components/CustomButtonGrid';

export default function App() {
  return (
    <main className="app">
      <Header />

      <div className="dashboard">
        <MovementPanel />
        <CustomButtonGrid />
      </div>

      <footer className="app-footer">
        <span>ROBO-DC DESKTOP</span>
        <span>Robot Control Interface</span>
      </footer>
    </main>
  );
}
