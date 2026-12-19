// LOCAL STORAGE
export function saveData(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

export function getData(key) {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : [];
}

export function removeData(key) {
  localStorage.removeItem(key);
}

// SESSION STORAGE
export function saveSession(key, data) {
  sessionStorage.setItem(key, JSON.stringify(data));
}

export function getSession(key) {
  const data = sessionStorage.getItem(key);
  return data? JSON.parse(data) : [];
}

export function removeSession(key) {
  sessionStorage.removeItem(key);
}