import api from '@msgapp/api-client';
import { EDIT_ACTIONS } from './editReducer';

async function submitProfile(editState, editDispatch, setUser) {
  const { inputValues, inputFiles, inputErrs } = editState;

  if (Object.keys(inputErrs) > 0) return;

  const formData = new FormData();

  for (const [key, value] of Object.entries(inputValues)) {
    formData.append(key, value);
  }

  for (const [key, value] of Object.entries(inputFiles)) {
    formData.append(key, value);
  }

  try {
    editDispatch({ type: EDIT_ACTIONS.START_SUBMIT_LOADING });
    const data = await api.put('users/me', formData);
    setUser(data);
    window.location.reload();
  } catch (error) {
    editDispatch({
      type: EDIT_ACTIONS.SAVE_SUBMIT_ERR,
      payload: error,
    });
  } finally {
    editDispatch({ type: EDIT_ACTIONS.END_SUBMIT_LOADING });
  }
}

export default submitProfile;
