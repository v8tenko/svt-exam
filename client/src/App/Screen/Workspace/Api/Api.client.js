import { ApiError } from './Api.error';

export class ApiClient {
  #token;
  #onUnauthorized;

  constructor({ token, onUnauthorized }) {
    this.#token = token;
    this.#onUnauthorized = onUnauthorized;
  }

  getAuthor() {
    return this.#request('GET', '/api/author/');
  }

  listTasks(runId) {
    return this.#request('GET', `/api/tasks/?${new URLSearchParams({ runId })}`);
  }

  createTask({ title, runId }) {
    return this.#request('POST', '/api/tasks/', { title, runId });
  }

  updateTask(id, patch) {
    return this.#request('PATCH', `/api/tasks/${id}/`, patch);
  }

  deleteTask(id) {
    return this.#request('DELETE', `/api/tasks/${id}/`);
  }

  async #request(method, url, body) {
    const response = await fetch(import.meta.env.BASE_URL + url.slice(1), {
      method,
      headers: this.#headers(body),
      body: body && JSON.stringify(body),
    });

    if (response.status === 401) {
      this.#onUnauthorized();
    }

    const data = await this.#readBody(response);

    if (!response.ok) {
      throw new ApiError(response.status, data?.error ?? `Ошибка ${response.status}`);
    }

    return data;
  }

  #headers(body) {
    const headers = { Authorization: `Bearer ${this.#token}` };

    if (body) {
      headers['Content-Type'] = 'application/json';
    }

    return headers;
  }

  async #readBody(response) {
    if (response.status === 204) {
      return null;
    }

    return response.json().catch(() => null);
  }
}
