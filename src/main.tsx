import { init } from '@noriginmedia/norigin-spatial-navigation';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import App from './app/App';
import { checkAccountLater } from './core/account';
import { startRemoteKeys } from './platform/keys';
import './styles/base.css';

// 1rem = 16 px on a 1920 screen, 8 px on Android TV's 960. A TV is always 16:9; a browser window is letterboxed.
const fit = () => {
  document.documentElement.style.fontSize = `${Math.min(window.innerWidth, (window.innerHeight * 16) / 9) / 120}px`;
};
fit();
window.addEventListener('resize', fit);

startRemoteKeys();
init({ throttle: 110, throttleKeypresses: true, shouldFocusDOMNode: true, domNodeFocusOptions: { preventScroll: true } });

createRoot(document.getElementById('root')!).render(<HashRouter><App /></HashRouter>);
checkAccountLater();
