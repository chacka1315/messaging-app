import { useMemo, useReducer } from 'react';
import { useCurrentUserContext } from '../auth/currentUserContext';
import styles from './Profile.module.css';
import { Button, LabeledInput, Error, ProfileIcon } from '@msgapp/ui';
import { LoadingSpinner } from '@msgapp/ui';
import submitProfile from './submitProfile';
import { EDIT_ACTIONS, editReducer, initState } from './editReducer';
import Select from 'react-select';
import getCountries from './getCountries';

function EditProfile({ user, setOnEdit }) {
  const countries = useMemo(() => getCountries(), []);
  const [editState, editDispatch] = useReducer(editReducer, user, initState);

  const { inputValues, inputErrs, previews, submitIsLoading, submitError } =
    editState;

  const { setUser } = useCurrentUserContext();

  const onInputChange = (e) => {
    editDispatch({
      type: EDIT_ACTIONS.UPDATE_INPUT,
      payload: e,
    });
  };

  const onCountrySelect = (e) => {
    editDispatch({
      type: EDIT_ACTIONS.UPDATE_COUNTRY,
      payload: e,
    });
  };

  const onFilesChange = (e) => {
    editDispatch({
      type: EDIT_ACTIONS.UPDATE_FILES,
      payload: e,
    });
    const { name, files } = e.target;
    const selected = files[0];

    if (selected) {
      const fileReader = new FileReader();
      fileReader.onloadend = () => {
        editDispatch({
          type: EDIT_ACTIONS.UPDATE_PREVIEWS,
          payload: { name, preview: fileReader.result },
        });
      };
      fileReader.readAsDataURL(selected);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    submitProfile(editState, editDispatch, setUser);
  };

  return (
    <div className={styles['profile-edit']}>
      <form onSubmit={handleSubmit} className={styles['profile-form']}>
        <ProfilePicsInputs
          previews={previews}
          inputErrs={inputErrs}
          onFilesChange={onFilesChange}
        />
        <div style={{ paddingLeft: '20px' }}>
          <Error error={inputErrs.banner} />
          <Error error={inputErrs.avatar} />
        </div>
        <div className={styles['edit-text']}>
          <LabeledInput
            label="Username"
            name="username"
            onChange={onInputChange}
            value={inputValues.username}
            id="username"
          >
            <Error error={inputErrs.username} />
          </LabeledInput>
          <section className={styles['bio-area']}>
            <label htmlFor="bio">Bio</label>
            <textarea
              name="bio"
              id="bio"
              onChange={onInputChange}
              value={inputValues.bio}
              rows={2}
            ></textarea>
            <Error error={inputErrs.bio} />
          </section>

          <LabeledInput
            label="Birthday"
            name="birthday"
            onChange={onInputChange}
            type="date"
            value={inputValues.birthday}
            id="birthday"
          >
            <Error error={inputErrs.birthday} />
          </LabeledInput>
          <label>
            Country
            <Select
              options={countries}
              onChange={onCountrySelect}
              value={{
                value: inputValues.country || '',
                label: inputValues.country || '',
              }}
              name="country"
              className={styles['country-select']}
              placeholder="Select you country"
            />
          </label>
          <Error error={submitError} />
        </div>
        <div className={styles['form-btns']}>
          <Button
            onClick={() => setOnEdit(false)}
            className={styles['cancel-btn']}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={Object.keys(inputErrs) > 0}>
            {submitIsLoading ? <LoadingSpinner /> : 'Save'}
          </Button>
        </div>
      </form>
    </div>
  );
}

function ProfilePicsInputs({ previews, onFilesChange }) {
  return (
    <div className={styles['profile-pics']}>
      <label className={styles['banner']}>
        {previews.banner ? (
          <img src={previews.banner} alt="banner" />
        ) : (
          <div className={styles['banner-subtitute']}></div>
        )}

        <input
          type="file"
          name="banner"
          accept="image/*"
          onChange={onFilesChange}
          style={{ display: 'none' }}
        />
      </label>
      <label className={styles['avatar']}>
        {previews.avatar ? (
          <img src={previews.avatar} alt="avatar" />
        ) : (
          <ProfileIcon />
        )}
        <input
          type="file"
          name="avatar"
          accept="image/*"
          onChange={onFilesChange}
          style={{ display: 'none' }}
        />
      </label>
    </div>
  );
}

export default EditProfile;
