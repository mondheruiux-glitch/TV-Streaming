import { FocusContext, useFocusable } from '@noriginmedia/norigin-spatial-navigation';
import { Bookmark, CircleUserRound, CloudSun, HandHeart, House, LayoutGrid, Moon, MoonStar, Radio, Search, Settings, Sun, Sunrise, Sunset } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import type { PrayerName } from '../core/prayer-engine';
import { useNextPrayer } from '../core/useNextPrayer';
import { useAccount } from '../core/store';
import { Focusable } from '../focus/Focusable';
import css from './SideMenu.module.css';

const ITEMS = [
  { path: '/search', label: 'Search', Icon: Search },
  { path: '/', label: 'Home', Icon: House },
  { path: '/live', label: 'Live', Icon: Radio },
  { path: '/browse', label: 'Browse', Icon: LayoutGrid },
  { path: '/my-list', label: 'My List', Icon: Bookmark },
  { path: '/donate', label: 'Donate', Icon: HandHeart },
  { path: '/profile', label: 'Profile', Icon: CircleUserRound },
  { path: '/settings', label: 'Settings', Icon: Settings },
];

const PRAYER_ICON: Record<PrayerName, typeof Sun> = { Fajr: MoonStar, Sunrise, Dhuhr: Sun, Asr: CloudSun, Maghrib: Sunset, Isha: Moon };

export const tabKey = (path: string) => `menu/${path}`;

/** Icons only until the viewer moves into it; then the labels appear over the page. */
export function SideMenu() {
  const { pathname } = useLocation();
  const nav = useNavigate();
  const prayer = useNextPrayer();
  const account = useAccount();
  const { ref, hasFocusedChild } = useFocusable<object, HTMLElement>({
    focusKey: 'menu',
    trackChildren: true,
    saveLastFocusedChild: false,
    preferredChildFocusKey: tabKey(pathname),
    autoRestoreFocus: false,
  });
  const PrayerIcon = PRAYER_ICON[prayer?.nextPrayer ?? 'Dhuhr'];
  const go = (path: string) => { if (pathname !== path) nav(path); };
  const itemClass = (path: string) => `${css.item} ${pathname === path ? css.selected : ''}`;

  return (
    <FocusContext.Provider value="menu">
      <nav ref={ref} className={`${css.menu} ${hasFocusedChild ? css.open : ''}`} aria-label="Main menu">
        <div className={css.shade} />
        <div className={css.logo}><img src="./logo.png" alt="Islam Channel" /></div>
        <div className={css.list}>
          {ITEMS.map((it) => (it.path === '/profile' && !account ? { ...it, label: 'Sign in' } : it)).map(({ path, label, Icon }) => (
            <Focusable key={path} focusKey={tabKey(path)} label={label} role="link" className={itemClass(path)} onSelect={() => go(path)}>
              <Icon aria-hidden="true" />
              <span className={css.label}>{label}</span>
            </Focusable>
          ))}
        </div>
        <div className={css.prayer}>
          <Focusable
            focusKey={tabKey('/prayer')}
            label={prayer ? `Prayer times. Next: ${prayer.nextPrayer} at ${prayer.nextPrayerTime}` : 'Prayer times'}
            role="link"
            className={itemClass('/prayer')}
            onSelect={() => go('/prayer')}
          >
            <PrayerIcon aria-hidden="true" />
            {prayer && <span className={css.next}><b>{prayer.nextPrayer}</b><span>{prayer.nextPrayerTime}</span></span>}
            <span className={css.label}>Prayer times{prayer && <small>{prayer.nextPrayer} at {prayer.nextPrayerTime}</small>}</span>
          </Focusable>
        </div>
      </nav>
    </FocusContext.Provider>
  );
}
