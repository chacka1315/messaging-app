import styles from './Login.module.css';
import { useEffect, useState } from 'react';
import { LabeledInput, Button, EyeIcon, Error } from '@msgapp/ui';
import { EyeOffIcon, LoadingSpinner } from '@msgapp/ui';
import utils from '@msgapp/utils';
import api from '@msgapp/api-client';
import { useCurrentUserContext } from './currentUserContext';
import { useNavigate, Link } from 'react-router';

const Login = function () {
  const initialForm = { email: '', password: '' };
  const [formData, setFormData] = useState(initialForm);
  const [formErr, setFormErr] = useState({});
  const [pwdIsHide, setPwdIsHide] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { setUser } = useCurrentUserContext();

  useEffect(() => {
    setUser(null);
  }, [setUser]);

  const togglePwdView = () => {
    setPwdIsHide((prev) => !prev);
  };

  const handleChange = (e) => {
    const { value, name } = e.target;
    const res = utils.validateField(name, value);

    if (!res.isValid) {
      setFormErr({ ...formErr, [name]: res.err });
    } else {
      const updatedErr = { ...formErr };
      delete updatedErr[name];
      setFormErr(updatedErr);
    }
    setError('');
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.email || !formData.password) return;
    setIsLoading(true);
    try {
      const options = { 'Content-Type': 'application/json' };
      const data = await api.post(
        'auth/login',
        JSON.stringify(formData),
        options,
      );
      localStorage.setItem('jwt', data.token);
      navigate('/', { replace: true });
    } catch (error) {
      setError(error.msg || 'A network error encountered.');
    }
    setIsLoading(false);
  };

  const handleBypass = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    const bybassData = {
      email: import.meta.env.VITE_FREE_LOGIN_EMAIL,
      password: import.meta.env.VITE_FREE_LOGIN_PWD,
    };

    try {
      const options = { 'Content-Type': 'application/json' };
      const data = await api.post(
        'auth/login',
        JSON.stringify(bybassData),
        options,
      );
      localStorage.setItem('jwt', data.token);
      navigate('/', { replace: true });
    } catch (error) {
      setError(error.msg || 'A network error encountered.');
    }
    setIsLoading(false);
  };
  return (
    <div className={styles['main']}>
      <div className={styles.login_form}>
        <div className={styles.formHead}>
          <h1>iChat's Sign in</h1>
          <div>
            <p>Connect your account</p>
            <p>
              Don't have account? <Link to="/register">Register</Link>
            </p>
          </div>
        </div>
        <form onSubmit={handleSubmit}>
          <LabeledInput
            value={formData.email}
            name="email"
            id="email"
            type="email"
            label="Email"
            onChange={handleChange}
          >
            {formErr.email && <Error error={formErr.email} />}
          </LabeledInput>
          <LabeledInput
            value={formData.password}
            name="password"
            id="password"
            type={pwdIsHide ? 'password' : 'text'}
            label="Password"
            className={styles.password}
            onChange={handleChange}
            autoComplete="off"
          >
            {formErr.password && <Error error={formErr.password} />}
            <Button
              className={styles.toggle_pwd_view}
              type="button"
              onClick={togglePwdView}
            >
              {pwdIsHide ? <EyeIcon /> : <EyeOffIcon />}
            </Button>
          </LabeledInput>
          {error && <Error error={error} />}
          <div className={styles['submit-section']}>
            <Button
              className={styles.submit_btn}
              type="submit"
              disabled={Object.keys(formErr).length > 0}
            >
              {isLoading ? <LoadingSpinner /> : 'Sign in'}
            </Button>
            <p style={{ width: '100%', textAlign: 'center' }}>OR</p>
            <Button
              className={styles.bypass_btn}
              onClick={handleBypass}
              type="button"
            >
              <p>Use a random account to visit</p>
              <p>(Visiter avec un compte random)</p>
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;
