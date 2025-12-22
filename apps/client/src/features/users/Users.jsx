import { useCallback, useEffect, useRef, useState } from 'react';
import api from '@msgapp/api-client';
import styles from './Users.module.css';
import { ProfileIcon, PulseLoader, StatusIcon } from '@msgapp/ui';
import Concersation from '../conversation/Conversation';
import utils from '@msgapp/utils';
import { useCurrentUserContext } from '../auth/currentUserContext';
import { useClientTypeContext } from '../../layout/clientTypeContext';

function Users() {
  const [selected, setSelected] = useState(null);
  return (
    <div className={styles.users}>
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
  const [searchQuery, setSearchQuery] = useState('');
  const timeOutRef = useRef(null);
  const fetchControlRef = useRef(null);
  const { sidebarIsOpen, setSidebarIsOpen, clientType } =
    useClientTypeContext();

  const fetchUsers = useCallback(async (endpoint) => {
    fetchControlRef.current?.abort();
    fetchControlRef.current = new AbortController();
    const options = { signal: fetchControlRef.current.signal };

    try {
      const data = await api.get(endpoint, options);
      setError(null);
      setUsers(data);
    } catch (error) {
      if (error.name === 'AbortError') return;

      setError(error.msg || 'A network error encountered.');
      setUsers(null);
    } finally {
      setisLoading(false);
    }
  }, []);

  //first fetch
  useEffect(() => {
    if (!sidebarIsOpen && clientType === 'mobile') {
      setSidebarIsOpen(true);
    }

    fetchUsers('users?page=1');
  }, [fetchUsers]);

  const onSearch = (e) => {
    const query = e.target.value;
    setSearchQuery(query);

    clearTimeout(timeOutRef.current);

    timeOutRef.current = setTimeout(() => {
      if (query.length >= 2 && query.length < 50) {
        fetchUsers(`users?username=${query}`);
      } else if (query.length === 0) {
        fetchUsers('users');
      }
    }, 400);
  };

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
      <div className={styles['sidebar-header']}>
        <input
          type="search"
          value={searchQuery}
          onChange={onSearch}
          placeholder="Search a user"
        />
      </div>
      <div className={styles['sidebar-content']}>
        {isLoading && (
          <div className={styles.loading}>
            <PulseLoader />
          </div>
        )}
        <h3 style={{ width: '100%', paddingLeft: '10px' }}>All users</h3>
        {error && <p>{error}</p>}
        {users && usersList}
      </div>
    </div>
  );
}

const UserCard = function ({ user, selected, setSelected }) {
  const connectedUser = useCurrentUserContext();
  const { setSidebarIsOpen, clientType } = useClientTypeContext();

  const onClick = () => {
    setSelected(user);
    if (clientType === 'mobile') {
      setSidebarIsOpen(false);
    }
  };

  const status = {
    online: (
      <span className={styles.online}>
        <StatusIcon />
      </span>
    ),
    offline: (
      <span className={styles.offline}>
        <StatusIcon />
      </span>
    ),
  };

  const isOnline = utils.checkStatus(user.lastSeen);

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
          <>
            {connectedUser.user.id === user.id
              ? `${user.username} (me)`
              : user.username}
            {isOnline ? status.online : status.offline}
          </>
        </p>
        <p className={styles.bio}>{user.profile.bio}</p>
      </div>
    </div>
  );
};

export default Users;
