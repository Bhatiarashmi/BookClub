const UID_KEY = "kitaab.uid";
const NAME_KEY = "kitaab.name";

function randomId(): string {
  try {
    return crypto.randomUUID();
  } catch {
    return "id-" + Math.random().toString(36).slice(2) + Date.now().toString(36);
  }
}

export function getUid(): string {
  try {
    let uid = localStorage.getItem(UID_KEY);
    if (!uid) {
      uid = randomId();
      localStorage.setItem(UID_KEY, uid);
    }
    return uid;
  } catch {
    return randomId();
  }
}

export function adoptIdentityFromUrl(): void {
  try {
    const hash = window.location.hash;
    if (!hash) return;
    const params = new URLSearchParams(hash.replace(/^#/, ""));
    const id = params.get("id");
    const name = params.get("name");
    if (id && name) {
      localStorage.setItem(UID_KEY, id);
      localStorage.setItem(NAME_KEY, name);
    }
    window.history.replaceState(
      null,
      "",
      window.location.pathname + window.location.search
    );
  } catch {
    // ignore
  }
}

export function getName(): string {
  try {
    return localStorage.getItem(NAME_KEY) || "";
  } catch {
    return "";
  }
}

export function saveName(name: string): void {
  try {
    localStorage.setItem(NAME_KEY, name);
  } catch {
    // ignore
  }
}

export function resetIdentity(): void {
  try {
    localStorage.removeItem(UID_KEY);
    localStorage.removeItem(NAME_KEY);
  } catch {
    // ignore
  }
}

export function getNote(month: string): string {
  try {
    return localStorage.getItem(`kitaab.note.${month}`) || "";
  } catch {
    return "";
  }
}

export function setNote(month: string, text: string): void {
  try {
    localStorage.setItem(`kitaab.note.${month}`, text);
  } catch {
    // ignore
  }
}
