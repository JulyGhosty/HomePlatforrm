import { NavLink, Outlet } from 'react-router-dom';
import { useT, type MessageKey } from '../i18n';
import { Icon, type IconName } from './Icon';

const TABS: { to: string; key: MessageKey; icon: IconName; end?: boolean }[] = [
  { to: '/', key: 'nav.home', icon: 'home', end: true },
  { to: '/search', key: 'nav.search', icon: 'search' },
  { to: '/map', key: 'nav.map', icon: 'map' },
  { to: '/guides', key: 'nav.guides', icon: 'book' },
];

/** Page frame for the four main tabs: top bar on wide screens, bottom bar on phones. */
export function Layout() {
  const t = useT();
  return (
    <div className="shell">
      <header className="topbar">
        <NavLink to="/" className="brand" aria-label={t('app.name')}>
          <span className="brand-mark" aria-hidden="true">
            <Icon name="home" size={18} />
          </span>
          <span className="brand-name">{t('app.name')}</span>
        </NavLink>
        <nav className="topnav" aria-label={t('app.name')}>
          {TABS.map((tab) => (
            <NavLink key={tab.to} to={tab.to} end={tab.end} className="topnav-link">
              {t(tab.key)}
            </NavLink>
          ))}
        </nav>
        <NavLink to="/settings" className="icon-btn" aria-label={t('nav.settings')}>
          <Icon name="settings" />
        </NavLink>
      </header>

      <main className="shell-main">
        <Outlet />
      </main>

      <nav className="bottomnav" aria-label={t('app.name')}>
        {TABS.map((tab) => (
          <NavLink key={tab.to} to={tab.to} end={tab.end} className="bottomnav-link">
            <Icon name={tab.icon} size={22} />
            <span>{t(tab.key)}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
