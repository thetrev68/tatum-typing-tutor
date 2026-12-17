import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { registerSW } from 'virtual:pwa-register'

registerSW({
  immediate: true,
  onRegisterError(error) {
    console.error('Service worker registration failed:', error);
  },
});

const root = document.getElementById('root');
const showGameError = (error) => {
  console.error('Critter Rescue could not render:', error);
  root.classList.add('game-status');
  root.textContent = 'Critter Rescue couldn’t load. Reload the page to try again.';
};

try {
  createRoot(root, { onUncaughtError: showGameError }).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
} catch (error) {
  showGameError(error);
}
