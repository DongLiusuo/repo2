import { GameEngine } from './components/GameEngine';
import { GameProvider } from './context/GameContext';

function App() {
  return (
    <GameProvider>
      <GameEngine />
    </GameProvider>
  );
}

export default App;
