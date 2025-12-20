import processDataReturn from './processDataReturn';
class ApiFetch {
  constructor(apiUrl) {
    this.apiUrl = apiUrl;
  }

  #getToken() {
    return localStorage.getItem('jwt');
  }

  saveToken(accessToken) {
    localStorage.setItem('jwt', accessToken);
  }

  #request = async (req) => {
    let res;
    res = await req();

    if (res.status === 401) {
      const refreshRes = await fetch(`${this.apiUrl}/auth/refresh`, {
        method: 'GET',
        credentials: 'include',
      });
      if (refreshRes.ok) {
        const tokenData = await refreshRes.json();
        this.saveToken(tokenData.token);
        res = await req();
      } else {
        return window.location.replace('/login');
      }
    }

    return await processDataReturn(res);
  };

  async get(endpoint, options = {}) {
    const req = async () => {
      return await fetch(`${this.apiUrl}/${endpoint}`, {
        method: 'GET',
        headers: { Authorization: `Bearer ${this.#getToken()}` },
        credentials: 'include',
        ...options,
      });
    };

    return await this.#request(req);
  }

  async post(endpoint, payload, headers = {}) {
    const req = async () => {
      return await fetch(`${this.apiUrl}/${endpoint}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.#getToken()}`,
          ...headers,
        },
        body: payload,
        credentials: 'include',
      });
    };

    return await this.#request(req);
  }

  async put(endpoint, payload, headers = {}) {
    const req = async () => {
      return await fetch(`${this.apiUrl}/${endpoint}`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${this.#getToken()}`,
          ...headers,
        },

        body: payload,
      });
    };

    return await this.#request(req);
  }

  async delete(endpoint) {
    const req = async () => {
      return await fetch(`${this.apiUrl}/${endpoint}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${this.#getToken()}` },
      });
    };

    return await this.#request(req);
  }
}

export default ApiFetch;
