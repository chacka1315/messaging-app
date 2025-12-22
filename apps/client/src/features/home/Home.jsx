import { useEffect, useState } from 'react';
import api from '@msgapp/api-client';
import styles from './Home.module.css';
import { ProfileIcon, PulseLoader, NewMsgIcon } from '@msgapp/ui';
import { Link } from 'react-router';
import Concersation from '../conversation/Conversation';
import { useClientTypeContext } from '../../layout/clientTypeContext';
import { useCurrentUserContext } from '../auth/currentUserContext';

function Home() {
  const [selected, setSelected] = useState(null);
  return (
    <div className={styles.home}>
      <Sidebar selected={selected} setSelected={setSelected} />
      {selected ? (
        <Concersation selected={selected} />
      ) : (
        <div className={styles['no-selected']}>
          <img src="/no-selected-img.svg" alt="" />
          <h1>Welcome to iChat</h1>
          <p>🚀 Start chatting with the all users</p>
        </div>
      )}
    </div>
  );
}

function Sidebar({ selected, setSelected }) {
  const [users, setUsers] = useState(null);
  const [isLoading, setisLoading] = useState(true);
  const [error, setError] = useState(null);

  const { sidebarIsOpen, setSidebarIsOpen, clientType } =
    useClientTypeContext();

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        if (!sidebarIsOpen && clientType === 'mobile') {
          console.log('set to');

          setSidebarIsOpen(true);
        }
        const data = await api.get('users/in-touch-users');
        setError(null);
        setUsers(data);
      } catch (error) {
        setError(error.msg || 'A network error encountered.');
        setUsers(null);
      } finally {
        setisLoading(false);
      }
    };

    fetchUsers();
  }, [setSelected]);

  const usersList = users?.map((user) => {
    return (
      <UserCard
        user={user}
        key={user.id}
        selected={selected}
        setSelected={setSelected}
      />
    );
  });

  return (
    <div
      className={styles.sidebar}
      style={
        !sidebarIsOpen && clientType === 'mobile' ? { display: 'none' } : {}
      }
    >
      <Link to="/users" className={styles['new-msg-link']}>
        <NewMsgIcon />
      </Link>

      <div className={styles['sidebar-header']}>
        <p className={styles.logo}>iChat</p>
      </div>

      <div className={styles['sidebar-content']}>
        {isLoading && (
          <div className={styles.loading}>
            <PulseLoader />
          </div>
        )}
        <h3 style={{ width: '100%', paddingLeft: '10px' }}>
          Discussions ({users?.length})
        </h3>
        {error && <p>{error}</p>}
        {users && usersList}
      </div>
    </div>
  );
}

const UserCard = function ({ user, selected, setSelected }) {
  const { setSidebarIsOpen, clientType } = useClientTypeContext();
  const connectedUser = useCurrentUserContext();

  const onClick = () => {
    setSelected(user);
    if (clientType === 'mobile') {
      setSidebarIsOpen(false);
    }
  };

  return (
    <div
      className={
        selected?.id === user.id
          ? `${styles['active-discussion']} ${styles['user-card']}`
          : styles['user-card']
      }
      onClick={onClick}
    >
      {user.profile.avatarUrl ? (
        <img src={user.profile.avatarUrl} alt="avatar" />
      ) : (
        <ProfileIcon />
      )}
      <div>
        <p className={styles.username}>
          {connectedUser.user.id === user.id
            ? `${user.username} (me)`
            : user.username}
        </p>
        <p className={styles.bio}>{user.profile.bio}</p>
      </div>
    </div>
  );
};

export default Home;
