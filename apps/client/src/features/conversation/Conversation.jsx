import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import styles from './Conversation.module.css';
import {
  ProfileIcon,
  ImageIcon,
  SendIcon,
  Button,
  LoadingSpinner,
} from '@msgapp/ui';
import { CheckedIcon } from '@msgapp/ui';
import api from '@msgapp/api-client';
import utils from '@msgapp/utils';
import { useCurrentUserContext } from '../auth/currentUserContext';
import { Link } from 'react-router';
import { useClientTypeContext } from '../../layout/clientTypeContext';

function Concersation({ selected }) {
  const [conversation, setConversation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const { sidebarIsOpen, clientType } = useClientTypeContext();

  useEffect(() => {
    const fetchMessages = async () => {
      try {
        setConversation(null);
        setError(null);
        setLoading(true);
        const endpoint = `messages/conversation?recipientId=${selected.id}`;
        const data = await api.get(endpoint);
        setConversation(data);
      } catch (error) {
        setError(error.msg || 'A network error encountered.');
        setConversation(null);
      } finally {
        setLoading(false);
      }
    };

    fetchMessages();
  }, [selected.id]);

  const messagesList = conversation?.map((message) => {
    return <MsgItem message={message} key={message.id} />;
  });

  return (
    <div
      className={styles.discussion}
      style={
        sidebarIsOpen && clientType === 'mobile' ? { display: 'none' } : {}
      }
    >
      {selected && <DiscussionHeader selected={selected} />}
      <section className={styles.messages}>
        {loading && <p className={styles.loading}>Loading...</p>}
        {error && (
          <p style={{ color: '#fff', width: '100%', textAlign: 'center' }}>
            <h1>Oops...</h1>
            {error}
          </p>
        )}
        {conversation && messagesList}
      </section>
      {selected && (
        <MessageInput selected={selected} setConversation={setConversation} />
      )}
    </div>
  );
}

function MsgItem({ message }) {
  let style;
  let backropStyle;
  const { user } = useCurrentUserContext();

  if (message.senderId === user.id) {
    style = { backgroundColor: '#bdbbff' };
    backropStyle = { justifyContent: 'right' };
  } else {
    style = { backgroundColor: '#fff' };
    backropStyle = { justifyContent: 'left' };
  }

  const time = (
    <span className={styles.time}>
      {utils.formatMsgTime(message.createdAt)} <CheckedIcon />
    </span>
  );

  return (
    <div className={styles['msg-bkc']} style={backropStyle}>
      <div style={style} key={message.id} className={styles['msg-card']}>
        {message.imageUrl && (
          <img src={message.imageUrl} alt="Unavailable image" />
        )}
        <p className={styles['msg-content']}>{message.content}</p>
        {time}
      </div>
    </div>
  );
}

function DiscussionHeader({ selected }) {
  const connectedUser = useCurrentUserContext();

  const status = {
    online: <span className={styles.online}>Online</span>,
    offline: <span className={styles.offline}>Offline</span>,
  };

  const isOnline = utils.checkStatus(selected.lastSeen);

  return (
    <div className={styles['discussion-header']}>
      <Link to={`/profile/${selected.id}`}>
        {selected.profile.avatarUrl ? (
          <img src={selected.profile.avatarUrl} alt="avatar" />
        ) : (
          <ProfileIcon />
        )}
        <p>
          {connectedUser.user.id === selected.id
            ? `${selected.username} (me)`
            : selected.username}
          {isOnline ? status.online : status.offline}
        </p>
      </Link>
    </div>
  );
}

function MessageInput({ selected, setConversation }) {
  const [message, setMessage] = useState('');
  const [image, setImage] = useState(null);
  const [imgErr, setImgErr] = useState(null);
  const [isSending, setIsSending] = useState(false);
  const [sendErr, setSendErr] = useState(null);

  const msgRef = useRef(null);
  const msgContainerRef = useRef(null);

  useLayoutEffect(() => {
    if (msgRef.current !== null) {
      msgRef.current.style.height = 'auto';
      msgRef.current.style.height = `${msgRef.current.scrollHeight}px`;
      msgContainerRef.current.style.height = `${msgRef.current.scrollHeight}px`;
    }
  });

  const onChange = (e) => {
    setMessage(e.target.value);
  };

  const handleImgChange = (e) => {
    const selected = e.target.files[0];

    if (selected?.size > 5 * 1024 * 1024) {
      e.target.value = '';
      setImgErr('Max allowed image size is 5 Mb❗');
      return;
    }

    setImage(selected);
  };

  const handleMessageSend = async (e) => {
    e.preventDefault();

    if (isSending) return;
    if (!image && message.trim().length === 0) return;
    const messageData = new FormData();
    messageData.append('content', message);
    messageData.append('message-images', image);
    const endpoint = `messages?recipientId=${selected.id}`;

    try {
      setIsSending(true);
      const sentMsg = await api.post(endpoint, messageData);
      setConversation((prev) => {
        const updatedConv = [...prev];
        updatedConv.push(sentMsg);
        return updatedConv;
      });
      setMessage('');
      setImage(null);
      setSendErr(null);
    } catch (error) {
      if (error.formErrors) {
        const errList = error.formErrors.map((err, index) => {
          return <p key={index}>{err.msg}</p>;
        });
        setSendErr(
          <>
            <p>{error.msg}</p>
            {errList}
          </>,
        );
      } else {
        setSendErr(error.msg || 'A network error encountered.');
      }
    } finally {
      setIsSending(false);
    }
  };

  return (
    <section className={styles['input-section']}>
      {imgErr && <PopUp setError={setImgErr}> {imgErr} </PopUp>}
      {sendErr && <PopUp setError={setSendErr}>{sendErr}</PopUp>}
      <form
        ref={msgContainerRef}
        className={styles['msg-container']}
        onSubmit={handleMessageSend}
      >
        <div className={styles['add-img']}>
          <label>
            <ImageIcon />
            <input
              type="file"
              style={{ display: 'none' }}
              accept="image/*"
              name="message-images"
              onChange={handleImgChange}
            />
          </label>
          {image && (
            <span>
              +1
              <Button type="button" onClick={() => setImage(null)}>
                ×
              </Button>
            </span>
          )}
        </div>
        <textarea
          ref={msgRef}
          name="message"
          value={message}
          onChange={onChange}
          rows={1}
          placeholder="Write a message"
          spellCheck="false"
        ></textarea>
        <Button className={styles['send-btn']} type="submit">
          {isSending ? <LoadingSpinner /> : <SendIcon color="#bdbbff" />}
        </Button>
      </form>
    </section>
  );
}

const PopUp = ({ children, setError }) => {
  const [isOpen, setIsOpen] = useState(true);
  const timeOutRef = useRef(null);

  useEffect(() => {
    const handleClose = () => {
      setError && setError(null);
      setIsOpen(false);
    };

    if (isOpen) {
      timeOutRef.current = setTimeout(() => {
        handleClose();
      }, 1000 * 10);
      document.addEventListener('click', handleClose);
    }

    return () => {
      clearTimeout(timeOutRef.current);
      document.removeEventListener('click', handleClose);
    };
  }, [isOpen, setError]);

  if (!isOpen) return null;

  return (
    <div className={styles['popup-bkc']}>
      <div className={styles['popup']}>
        {children}
        <span className={styles['popup-timeout']}></span>
      </div>
    </div>
  );
};

export default Concersation;
