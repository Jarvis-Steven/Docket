// Everything Docket saves on the phone, in localStorage. Nothing here needs internet.

const listeners = [];

// Reads a saved value, or gives back `empty` if there is none.
function read(key, empty) {
  try { return JSON.parse(localStorage.getItem(key)) ?? empty; } catch { return empty; }
}

// Saves a value and tells everyone who is listening.
function write(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
  listeners.forEach((callback) => callback(key));
}

// A random id for this phone, made once. It lets the Sheet tell phones apart.
export function getDevice() {
  let id = localStorage.getItem("docket.device");
  if (!id) {
    id = "phone-" + Math.random().toString(36).slice(2, 10);
    localStorage.setItem("docket.device", id);
  }
  return id;
}

export const getProfile = () => read("docket.profile", null);
export const saveProfile = (profile) => write("docket.profile", profile);
export const getAnswers = () => read("docket.answers", {});
export const saveAnswer = (id, value) => write("docket.answers", { ...getAnswers(), [id]: value });
export const getTicks = () => read("docket.ticks", {});
export const getQueue = () => read("docket.queue", []);

// Saves a tick on the phone AND puts it in the queue to send later.
export function setTick(stepId, done) {
  localStorage.setItem("docket.ticks", JSON.stringify({ ...getTicks(), [stepId]: done }));
  write("docket.queue", [...getQueue(), { stepId, done, at: new Date().toISOString(), device: getDevice() }]);
}

// Removes the first `count` items from the queue (the ones that were sent).
export function clearQueue(count) {
  write("docket.queue", getQueue().slice(count));
}

// Lets other files run code after any save.
export function onChange(callback) {
  listeners.push(callback);
}

// Removes everything Docket saved on this phone.
export function deleteAll() {
  Object.keys(localStorage).filter((key) => key.startsWith("docket."))
    .forEach((key) => localStorage.removeItem(key));
}
