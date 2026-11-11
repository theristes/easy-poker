export const createActionId = () => Array.from(crypto.getRandomValues(new Uint8Array(16)),
  (value) => value.toString(16).padStart(2, "0")).join("");

export const requestRoom = async (path, { sessionToken, body, signal } = {}) => {
  const response = await fetch(`/api/rooms${path}`, {
    method: body === undefined ? "GET" : "POST",
    headers: {
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      ...(sessionToken ? { Authorization: `Bearer ${sessionToken}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: signal ?? AbortSignal.timeout(10000),
  });
  const result = await response.json();
  if (!response.ok) {
    const error = new Error(result.message ?? "Unable to connect to the room.");
    error.status = response.status;
    throw error;
  }
  return result;
};

export const loadSession = () => {
  try {
    const session = JSON.parse(sessionStorage.getItem("easyPokerSession"));
    return session?.roomId && session?.sessionToken ? session : null;
  } catch { return null; }
};

export const saveSession = (session) => {
  try {
    if (session) sessionStorage.setItem("easyPokerSession", JSON.stringify(session));
    else sessionStorage.removeItem("easyPokerSession");
    return true;
  } catch { return false; }
};