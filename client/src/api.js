const BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

// Every request to the backend goes through this one function.
export async function api(path, { method = 'GET', body } = {}) {
  const token = localStorage.getItem('token');
  let res;
  try {
    res = await fetch(BASE + path, {
      method,
      headers: {
        ...(body && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new Error('Cannot reach the server. Is the API running?');
  }

  // The login is too old or not valid. Go back to the login screen from anywhere.
  if (res.status === 401 && token) {
    localStorage.removeItem('token');
    window.location.assign('/?expired');
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || 'Something went wrong');
    err.status = res.status;
    throw err;
  }
  return data;
}
