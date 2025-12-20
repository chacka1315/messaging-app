import styles from './Navbar.module.css';
import { NavLink, Link } from 'react-router';
import { MsgIcon, ProfileIcon, UsersIcon } from '@msgapp/ui';
import { useCurrentUserContext } from '../../features/auth/currentUserContext';
import { useClientTypeContext } from '../clientTypeContext';

function Navbar() {
  const { user } = useCurrentUserContext();
  const { setSidebarIsOpen, clientType } = useClientTypeContext();

  const onNavigation = () => {
    if (clientType !== 'mobile') return;
    setSidebarIsOpen(true);
  };

  return (
    <nav className={styles.navbar}>
      <div>
        <NavLink
          to="/"
          end
          className={({ isActive }) => (isActive ? styles['active-link'] : '')}
          onClick={onNavigation}
        >
          <MsgIcon />
        </NavLink>
        <NavLink
          to="/users"
          className={({ isActive }) => (isActive ? styles['active-link'] : '')}
          onClick={onNavigation}
        >
          <UsersIcon />
        </NavLink>
      </div>
      <Link to="/profile/me" className={styles.profile}>
        {user.profile.avatarUrl ? (
          <img src={user.profile.avatarUrl} alt="avatar" />
        ) : (
          <ProfileIcon />
        )}
      </Link>
    </nav>
  );
}
export default Navbar;
