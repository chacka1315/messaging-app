import utils from '@msgapp/utils';

export function initState(user) {
  return {
    inputValues: {
      bio: user.profile.bio || '',
      birthday: utils.formatISODate(user.profile.birthday),

      country: user.profile.country || '',
      username: user.username || '',
    },
    inputErrs: {},
    inputFiles: { avatar: null, banner: null },
    previews: {
      avatar: user.profile.avatarUrl,
      banner: user.profile.bannerUrl,
    },
    submitIsLoading: false,
    submitError: null,
  };
}

export const EDIT_ACTIONS = {
  UPDATE_INPUT: 'update_input',
  UPDATE_COUNTRY: 'update_country',
  UPDATE_FILES: 'update_files',
  UPDATE_PREVIEWS: 'update_previews',
  SAVE_SUBMIT_ERR: 'save_sub_err',
  START_SUBMIT_LOADING: 'update_submit_loading',
  END_SUBMIT_LOADING: 'end_submit_loading',
};

export function editReducer(state, action) {
  switch (action.type) {
    case EDIT_ACTIONS.UPDATE_INPUT: {
      const e = action.payload;
      const { value, name } = e.target;

      const inputValues = { ...state.inputValues, [name]: value };
      const validation = utils.validateField(name, value);

      let inputErrs = { ...state.inputErrs };

      if (!validation.isValid) {
        inputErrs[name] = validation.err;
      } else {
        delete inputErrs[name];
      }

      return { ...state, inputValues, inputErrs };
    }

    case EDIT_ACTIONS.UPDATE_COUNTRY: {
      const { value } = action.payload;

      const inputValues = { ...state.inputValues, country: value };

      return { ...state, inputValues };
    }

    case EDIT_ACTIONS.UPDATE_FILES: {
      const e = action.payload;
      const { name, files } = e.target;
      const selected = files[0];

      if (!selected) return;

      const validation = utils.validateField(name, selected);

      let inputErrs = { ...state.inputErrs };

      let inputFiles = { ...state.inputFiles };

      if (validation.isValid) {
        inputFiles[name] = selected;
        delete inputErrs[name];
      } else {
        inputErrs[name] = validation.err;
      }
      return { ...state, inputErrs, inputFiles };
    }
    case EDIT_ACTIONS.UPDATE_PREVIEWS: {
      const { name, preview } = action.payload;

      let previews = { ...state.previews };
      previews[name] = preview;

      return { ...state, previews };
    }
    case EDIT_ACTIONS.SAVE_SUBMIT_ERR: {
      const submitError = action.payload.msg;
      const formErrors = action.payload.formErrors;
      let inputErrs = { ...state.inputErrs };

      for (const err of formErrors) {
        inputErrs[err.path] = err.msg;
      }

      return { ...state, submitError, inputErrs };
    }

    case EDIT_ACTIONS.START_SUBMIT_LOADING: {
      return { ...state, submitIsLoading: true };
    }
    case EDIT_ACTIONS.END_SUBMIT_LOADING: {
      return { ...state, submitIsLoading: false };
    }

    default: {
      throw new Error(`Unknown action ${action.type}`);
    }
  }
}
