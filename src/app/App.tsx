import { doesFocusableExist, getCurrentFocusKey, setFocus } from '@noriginmedia/norigin-spatial-navigation';
import { Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useRemoteKey } from '../platform/useRemoteKey';
import Browse from '../screens/Browse';
import Donate from '../screens/Donate';
import Home from '../screens/Home';
import Live from '../screens/Live';
import MyList from '../screens/MyList';
import NotReady from '../screens/NotReady';
import Prayer from '../screens/Prayer';
import Profile from '../screens/Profile';
import Search from '../screens/Search';
import Settings from '../screens/Settings';
import Show from '../screens/Show';
import { AdhkarReminder } from './AdhkarReminder';
import { SideMenu, tabKey } from './SideMenu';

const TAB_PATHS = ['/', '/search', '/browse', '/prayer', '/my-list', '/settings', '/profile', '/donate'];

function ShowRoute() {
  const { id = '' } = useParams();
  return <Show key={id} id={id} />;
}

function WatchRoute() {
  const { ep } = useParams();
  return (
    <NotReady
      title={ep ? `Episode ${ep} has no video yet` : 'This title has no video yet'}
      text="The channel has not supplied episode videos. The player arrives in Phase 3."
      action="Go back"
    />
  );
}

export default function App() {
  const { pathname } = useLocation();
  const nav = useNavigate();
  const isTab = TAB_PATHS.includes(pathname);

  // Back: previous screen, then the side menu, then Home. Leaving the app is the platform shell's job.
  useRemoteKey('back', () => {
    if (!isTab) { if ((window.history.state?.idx ?? 0) > 0) nav(-1); else nav('/', { replace: true }); return; }
    if (!getCurrentFocusKey()?.startsWith('menu/') && doesFocusableExist(tabKey(pathname))) { setFocus(tabKey(pathname)); return; }
    if (pathname !== '/') nav('/');
  });

  return (
    <>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/live" element={<Live />} />
        <Route path="/show/:id" element={<ShowRoute />} />
        <Route path="/watch/:id/:ep?" element={<WatchRoute />} />
        <Route path="/search" element={<Search />} />
        <Route path="/browse" element={<Browse />} />
        <Route path="/prayer" element={<Prayer />} />
        <Route path="/my-list" element={<MyList />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/donate" element={<Donate />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<Home />} />
      </Routes>
      {isTab && <SideMenu />}
      <AdhkarReminder />
    </>
  );
}
