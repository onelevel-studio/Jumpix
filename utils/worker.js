import { auth } from "./firebase.js";

const WORKER_URL = "https://jumpix.eliott-1421.workers.dev";

export async function callWorker(route, body) {
  const res = await fetch(`${WORKER_URL}/${route}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${await auth.currentUser.getIdToken()}` },
    body: JSON.stringify(body)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
}
