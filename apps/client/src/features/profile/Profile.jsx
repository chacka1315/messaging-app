import { useEffect, useState } from 'react';
import { useCurrentUserContext } from '../auth/currentUserContext';
import styles from './Profile.module.css';
import { useParams } from 'react-router';
import api from '@msgapp/api-client';
import { ProfileIcon, CalendarIcon, LocationIcon, Button } from '@msgapp/ui';
import { GiftIcon } from '@msgapp/ui';
import utils from '@msgapp/utils';
import EditProfile from './EditProfile';

function Profile() {
  const [onEdit, setOnEdit] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [profile, setProfile] = useState(null);
  const { user } = useCurrentUserContext();

  const { profileId } = useParams();

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const data = await api.get(`users/${profileId}`);
        setError(null);
        setProfile(data);
      } catch (error) {
        setError(error.msg || 'A network error occured.');
        setProfile(null);
      } finally {
        setLoading(null);
      }
    };

    const fetchMe = () => {
      setError(null);
      setLoading(false);
      setProfile(user);
    };

    if (profileId === 'me') {
      fetchMe();
    } else {
      fetchUser();
    }
  }, [profileId, user]);

  return (
    <div className={styles.profile}>
      {loading && <p className={styles.loading}>Loading...</p>}
      {error && (
        <p style={{ color: '#fff', width: '100%', textAlign: 'center' }}>
          <h1>Oops...</h1>
          {error}
        </p>
      )}

      {profile && !onEdit && (
        <ShowProfile
          user={profile}
          isMe={user.id === profile.id}
          setOnEdit={setOnEdit}
        />
      )}
      {profile && onEdit && (
        <EditProfile user={profile} setOnEdit={setOnEdit} />
      )}
    </div>
  );
}

function ShowProfile({ user, isMe, setOnEdit }) {
  return (
    <div className={styles['user-profile']}>
      <div className={styles['profile-pics']}>
        <div className={styles['banner']}>
          {user.profile.bannerUrl ? (
            <img src={user.profile.bannerUrl} alt="banner" />
          ) : (
            <div className={styles['banner-subtitute']}></div>
          )}
        </div>
        <div className={styles['avatar']}>
          {user.profile.avatarUrl ? (
            <img src={user.profile.avatarUrl} alt="avatar" />
          ) : (
            <ProfileIcon />
          )}
        </div>
        {isMe && (
          <Button
            onClick={() => setOnEdit(true)}
            className={styles['edit-btn']}
          >
            Edit profile
          </Button>
        )}
      </div>
      <UserInfos user={user} />
    </div>
  );
}

function UserInfos({ user }) {
  return (
    <div className={styles['user-infos']}>
      <p className={styles['username']}>{user.username}</p>
      <p className={styles['email']}>{user.email}</p>
      <p className={styles['bio']}>{user.profile.bio}</p>
      <div>
        {user.profile.country && (
          <p>
            <LocationIcon />
            {user.profile.country}
          </p>
        )}
        {user.profile.birthday && (
          <p>
            <GiftIcon /> Birthday: {utils.formatBirthday(user.profile.birthday)}
          </p>
        )}
        <p>
          <CalendarIcon /> Join iChat on {utils.formatJoinDate(user.createdAt)}
        </p>
      </div>
    </div>
  );
}

export default Profile;
