import styles from './Register.module.css';
import { Link, useNavigate } from 'react-router';
import { useState } from 'react';
import { LabeledInput, EyeIcon, EyeOffIcon } from '@msgapp/ui';
import { LoadingSpinner, Error, Button } from '@msgapp/ui';
import utils from '@msgapp/utils';
import api from '@msgapp/api-client';

const Register = function () {
  const initialForm = {
    email: '',
    password: '',
    password_confirmation: '',
    username: '',
  };

  const [formData, setFormData] = useState(initialForm);
  const [formErr, setFormErr] = useState({});
  const [pwdIsHide, setPwdIsHide] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const togglePwdView = () => {
    setPwdIsHide((prev) => !prev);
  };

  const handleChange = (e) => {
    const { value, name } = e.target;
    setFormData({ ...formData, [name]: value });

    if (name !== 'password_confirmation') {
      const res = utils.validateField(name, value);

      if (!res.isValid) {
        setFormErr({ ...formErr, [name]: res.err });
      } else {
        const updatedErr = { ...formErr };
        delete updatedErr[name];
        setFormErr(updatedErr);
      }
    }

    if (name === 'password_confirmation') {
      const pwdMatch = utils.checkConfirmationPwd(formData.password, value);

      if (!pwdMatch.isValid) {
        setFormErr({ ...formErr, [name]: pwdMatch.err });
      } else {
        const updatedErr = { ...formErr };
        delete updatedErr[name];
        setFormErr(updatedErr);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const options = { 'Content-Type': 'application/json' };
      await api.post('auth/sign-up', JSON.stringify(formData), options);
      navigate('/login', { replace: true });
    } catch (error) {
      const serverErrs = {};
      error.formErrors.forEach((field) => (serverErrs[field.path] = field.msg));
      setFormErr(serverErrs);
    }
    setIsLoading(false);
  };

  return (
    <div className={styles['main']}>
      <div className={styles.register_form}>
        <div className={styles.formHead}>
          <h1>iChat's Sign up</h1>
          <div>
            <p>Create an account to start</p>
            <p>
              Already have account? <Link to="/login">Sign in</Link>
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
            required
          >
            {formErr.email && <Error error={formErr.email} />}
          </LabeledInput>
          <LabeledInput
            value={formData.username}
            name="username"
            id="username"
            label="Username"
            onChange={handleChange}
            required
          >
            {formErr.username && <Error error={formErr.username} />}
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
            required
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
          <LabeledInput
            value={formData.password_confirmation}
            name="password_confirmation"
            id="password_confirmation"
            type={pwdIsHide ? 'password' : 'text'}
            label="Confirm your passsword"
            className={styles.password}
            onChange={handleChange}
            autoComplete="off"
            required
          >
            {formErr.password_confirmation && (
              <Error error={formErr.password_confirmation} />
            )}
          </LabeledInput>
          <Button
            className={styles.submit_btn}
            type="submit"
            disabled={Object.keys(formErr).length > 0}
          >
            {isLoading ? <LoadingSpinner /> : 'Create account'}
          </Button>
        </form>
      </div>
    </div>
  );
};

export default Register;
