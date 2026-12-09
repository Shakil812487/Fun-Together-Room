export type MemberBadge = "VIP" | "SVIP" | null;
export type MemberRole = "member" | "host" | "moderator";
export type DirectMessagePermission = "everyone" | "followers" | "closed";

export type RoomIdentity = {
  id: string;
  publicId: string;
  displayName: string;
  level: number;
  badge: MemberBadge;
  avatarUrl: string | null;
  role: MemberRole;
};

export type RoomMember = RoomIdentity & {
  seat: number | null;
  micMuted: boolean;
  speaking: boolean;
  chatMuted: boolean;
  banned: boolean;
  directMessagePermission: DirectMessagePermission;
  joinedAt: number;
  lastSeenAt: number;
  tabs: Record<string, number>;
};

export type RoomMessage = {
  id: string;
  userId: string;
  displayName: string;
  level: number;
  kind: "text" | "emoji" | "sticker" | "image" | "gift";
  text?: string;
  imageUrl?: string;
  giftIcon?: string;
  giftName?: string;
  createdAt: number;
};

export type GiftTransaction = {
  id: string;
  senderId: string;
  receiverId: string;
  giftId: string;
  giftName: string;
  giftIcon: string;
  amount: number;
  createdAt: number;
};

export type RoomReport = {
  id: string;
  reporterId: string;
  targetId: string;
  reason: string;
  createdAt: number;
};

export type DirectMessage = {
  id: string;
  senderId: string;
  receiverId: string;
  senderName?: string;
  receiverName?: string;
  text: string;
  createdAt: number;
};

export type RoomSnapshot = {
  version: number;
  updatedAt: number;
  members: RoomMember[];
  messages: RoomMessage[];
  giftTransactions: GiftTransaction[];
  balances: Record<string, number>;
  giftEarnings: Record<string, number>;
  followedByUser: Record<string, string[]>;
  blockedByUser: Record<string, string[]>;
  reports: RoomReport[];
  directMessages: DirectMessage[];
  chatPermission: "everyone" | "seated" | "off";
};

export const DEFAULT_ROOM_BALANCE = 0;
export const ROOM_MEMBER_TIMEOUT_MS = 45_000;

const STORAGE_PREFIX = "ft-room-session-v1:";
const DEMO_BALANCE_CLEANUP_KEY = `${STORAGE_PREFIX}demo-balance-cleanup-v1`;
const IDENTITY_KEY = "ft-room-local-identity-v1";
const TAB_KEY = "ft-room-local-tab-v1";
const volatileSnapshots = new Map<string, RoomSnapshot>();
const publisherChannels = new Map<string, BroadcastChannel>();

function makeId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

function makePublicId(id: string) {
  const suffix = id.replace(/[^a-z0-9]/gi, "").slice(-8).toUpperCase();
  return `FT-${suffix.padStart(8, "0")}`;
}

export function createEmptyRoomSnapshot(): RoomSnapshot {
  return {
    version: 0,
    updatedAt: 0,
    members: [],
    messages: [],
    giftTransactions: [],
    balances: {},
    giftEarnings: {},
    followedByUser: {},
    blockedByUser: {},
    reports: [],
    directMessages: [],
    chatPermission: "everyone",
  };
}

function clearSavedDemoBalances() {
  if (typeof window === "undefined") return;
  try {
    if (window.localStorage.getItem(DEMO_BALANCE_CLEANUP_KEY)) return;
    for (let index = window.localStorage.length - 1; index >= 0; index -= 1) {
      const key = window.localStorage.key(index);
      if (!key?.startsWith(STORAGE_PREFIX) || key === DEMO_BALANCE_CLEANUP_KEY) continue;
      try {
        const saved: unknown = JSON.parse(window.localStorage.getItem(key) ?? "null");
        if (saved && typeof saved === "object" && !Array.isArray(saved)) {
          (saved as Partial<RoomSnapshot>).balances = {};
          window.localStorage.setItem(key, JSON.stringify(saved));
        }
      } catch {
        // Ignore an invalid saved room snapshot and keep cleaning the other rooms.
      }
    }
    window.localStorage.setItem(DEMO_BALANCE_CLEANUP_KEY, "done");
  } catch {
    // Room state remains usable when browser storage is unavailable.
  }
}

export function getLocalRoomIdentity(): RoomIdentity {
  if (typeof window === "undefined") {
    return {
      id: "server-guest",
      publicId: "FT-GUEST",
      displayName: "Guest",
      level: 1,
      badge: null,
      avatarUrl: null,
      role: "member",
    };
  }

  try {
    const saved = window.localStorage.getItem(IDENTITY_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as Partial<RoomIdentity>;
      if (typeof parsed.id === "string" && typeof parsed.publicId === "string") {
        return {
          id: parsed.id,
          publicId: parsed.publicId,
          displayName: typeof parsed.displayName === "string" ? parsed.displayName : "Guest",
          level: typeof parsed.level === "number" ? parsed.level : 1,
          badge: parsed.badge === "VIP" || parsed.badge === "SVIP" ? parsed.badge : null,
          avatarUrl: typeof parsed.avatarUrl === "string" ? parsed.avatarUrl : null,
          role: parsed.role === "host" || parsed.role === "moderator" ? parsed.role : "member",
        };
      }
    }
  } catch {
    // Continue with a temporary local identity when storage is unavailable.
  }

  const id = `local-${makeId()}`;
  const identity: RoomIdentity = {
    id,
    publicId: makePublicId(id),
    displayName: "Guest",
    level: 1,
    badge: null,
    avatarUrl: null,
    role: "member",
  };
  try {
    window.localStorage.setItem(IDENTITY_KEY, JSON.stringify(identity));
  } catch {
    // The active page can still use this identity without persistent storage.
  }
  return identity;
}

export function getRoomTabId() {
  if (typeof window === "undefined") return "server-tab";
  try {
    const saved = window.sessionStorage.getItem(TAB_KEY);
    if (saved) return saved;
    const id = `tab-${makeId()}`;
    window.sessionStorage.setItem(TAB_KEY, id);
    return id;
  } catch {
    return `tab-${makeId()}`;
  }
}

function storageKey(roomId: string) {
  return `${STORAGE_PREFIX}${roomId}`;
}

function normalizeSnapshot(input: unknown): RoomSnapshot {
  const empty = createEmptyRoomSnapshot();
  if (!input || typeof input !== "object") return empty;
  const value = input as Partial<RoomSnapshot>;
  return {
    ...empty,
    ...value,
    members: Array.isArray(value.members) ? value.members : [],
    messages: Array.isArray(value.messages) ? value.messages : [],
    giftTransactions: Array.isArray(value.giftTransactions) ? value.giftTransactions : [],
    balances: value.balances && typeof value.balances === "object" ? value.balances : {},
    giftEarnings: value.giftEarnings && typeof value.giftEarnings === "object" ? value.giftEarnings : {},
    followedByUser: value.followedByUser && typeof value.followedByUser === "object" ? value.followedByUser : {},
    blockedByUser: value.blockedByUser && typeof value.blockedByUser === "object" ? value.blockedByUser : {},
    reports: Array.isArray(value.reports) ? value.reports : [],
    directMessages: Array.isArray(value.directMessages) ? value.directMessages : [],
    chatPermission: value.chatPermission === "seated" || value.chatPermission === "off" ? value.chatPermission : "everyone",
  };
}

export function readRoomSnapshot(roomId: string): RoomSnapshot {
  if (typeof window !== "undefined") {
    try {
      clearSavedDemoBalances();
      const saved = window.localStorage.getItem(storageKey(roomId));
      const snapshot = saved ? normalizeSnapshot(JSON.parse(saved)) : createEmptyRoomSnapshot();
      volatileSnapshots.set(roomId, snapshot);
      return snapshot;
    } catch {
      // Fall back to the in-memory snapshot when browser storage is unavailable.
    }
  }
  const volatile = volatileSnapshots.get(roomId);
  return volatile ? normalizeSnapshot(volatile) : createEmptyRoomSnapshot();
}

function publishRoomSnapshot(roomId: string, snapshot: RoomSnapshot) {
  volatileSnapshots.set(roomId, snapshot);
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(storageKey(roomId), JSON.stringify(snapshot));
  } catch {
    // Same-page state and BroadcastChannel updates remain available if storage is full.
  }
  window.dispatchEvent(new CustomEvent(`ft-room-update:${roomId}`));
  if (typeof BroadcastChannel !== "undefined") {
    let channel = publisherChannels.get(roomId);
    if (!channel) {
      channel = new BroadcastChannel(`ft-room-update:${roomId}`);
      publisherChannels.set(roomId, channel);
    }
    channel.postMessage({ updated: true, version: snapshot.version });
  }
}

function commitRoomChange(roomId: string, change: (snapshot: RoomSnapshot) => boolean) {
  const snapshot = readRoomSnapshot(roomId);
  if (!change(snapshot)) return false;
  snapshot.version += 1;
  snapshot.updatedAt = Date.now();
  publishRoomSnapshot(roomId, snapshot);
  return true;
}

export function subscribeRoomSnapshot(roomId: string, onChange: () => void) {
  if (typeof window === "undefined") return () => undefined;
  const eventName = `ft-room-update:${roomId}`;
  const onStorage = (event: StorageEvent) => {
    if (event.key === storageKey(roomId)) onChange();
  };
  window.addEventListener(eventName, onChange);
  window.addEventListener("storage", onStorage);
  const channel = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel(eventName) : null;
  if (channel) channel.onmessage = onChange;
  return () => {
    window.removeEventListener(eventName, onChange);
    window.removeEventListener("storage", onStorage);
    channel?.close();
  };
}

export function pruneExpiredRoomMembers(snapshot: RoomSnapshot, now: number, timeoutMs = ROOM_MEMBER_TIMEOUT_MS) {
  let changed = false;
  const members: RoomMember[] = [];
  for (const member of snapshot.members) {
    const tabs = Object.fromEntries(
      Object.entries(member.tabs).filter(([, lastSeenAt]) => now - lastSeenAt <= timeoutMs),
    );
    const tabTimes = Object.values(tabs);
    if (tabTimes.length === 0) {
      changed = true;
      continue;
    }
    const lastSeenAt = Math.max(...tabTimes);
    if (lastSeenAt !== member.lastSeenAt || Object.keys(tabs).length !== Object.keys(member.tabs).length) changed = true;
    members.push({ ...member, tabs, lastSeenAt });
  }
  if (changed) snapshot.members = members;
  return changed;
}

export function joinRoomMemberInSnapshot(snapshot: RoomSnapshot, identity: RoomIdentity, tabId: string, now: number) {
  pruneExpiredRoomMembers(snapshot, now);
  const existing = snapshot.members.find((member) => member.id === identity.id);
  if (existing) {
    snapshot.members = snapshot.members.map((member) => member.id === identity.id
      ? { ...member, ...identity, tabs: { ...member.tabs, [tabId]: now }, lastSeenAt: now }
      : member);
  } else {
    snapshot.members = [...snapshot.members, {
      ...identity,
      seat: null,
      micMuted: true,
      speaking: false,
      chatMuted: false,
      banned: false,
      directMessagePermission: "everyone",
      joinedAt: now,
      lastSeenAt: now,
      tabs: { [tabId]: now },
    }];
  }
  if (snapshot.balances[identity.id] === undefined) snapshot.balances[identity.id] = DEFAULT_ROOM_BALANCE;
  return snapshot;
}

export function joinRoomMember(roomId: string, identity: RoomIdentity, tabId: string) {
  commitRoomChange(roomId, (snapshot) => {
    const before = snapshot.members.find((member) => member.id === identity.id);
    const oldTabTime = before?.tabs[tabId];
    const now = Date.now();
    joinRoomMemberInSnapshot(snapshot, identity, tabId, now);
    return oldTabTime !== now || !before;
  });
  return readRoomSnapshot(roomId);
}

export function heartbeatRoomMember(roomId: string, userId: string, tabId: string) {
  commitRoomChange(roomId, (snapshot) => {
    const now = Date.now();
    const pruned = pruneExpiredRoomMembers(snapshot, now);
    const member = snapshot.members.find((entry) => entry.id === userId);
    if (!member) return pruned;
    member.tabs[tabId] = now;
    member.lastSeenAt = now;
    return true;
  });
  return readRoomSnapshot(roomId);
}

export function leaveRoomMemberInSnapshot(snapshot: RoomSnapshot, userId: string, tabId: string) {
  const member = snapshot.members.find((entry) => entry.id === userId);
  if (!member || member.tabs[tabId] === undefined) return false;
  const tabs = { ...member.tabs };
  delete tabs[tabId];
  if (Object.keys(tabs).length === 0) {
    snapshot.members = snapshot.members.filter((entry) => entry.id !== userId);
  } else {
    snapshot.members = snapshot.members.map((entry) => entry.id === userId
      ? { ...entry, tabs, lastSeenAt: Math.max(...Object.values(tabs)) }
      : entry);
  }
  return true;
}

export function leaveRoomMember(roomId: string, userId: string, tabId: string) {
  commitRoomChange(roomId, (snapshot) => leaveRoomMemberInSnapshot(snapshot, userId, tabId));
  return readRoomSnapshot(roomId);
}

export function claimMicSeatInSnapshot(snapshot: RoomSnapshot, userId: string, seat: number, allowed: boolean) {
  if (!allowed || !Number.isInteger(seat) || seat < 1) return false;
  const member = snapshot.members.find((entry) => entry.id === userId);
  if (!member || snapshot.members.some((entry) => entry.id !== userId && entry.seat === seat)) return false;
  member.seat = seat;
  member.micMuted = true;
  member.speaking = false;
  return true;
}

export function claimMicSeat(roomId: string, userId: string, seat: number, allowed = true) {
  const accepted = commitRoomChange(roomId, (snapshot) => claimMicSeatInSnapshot(snapshot, userId, seat, allowed));
  return { accepted, snapshot: readRoomSnapshot(roomId) };
}

export function releaseMicSeatInSnapshot(snapshot: RoomSnapshot, userId: string) {
  const member = snapshot.members.find((entry) => entry.id === userId);
  if (!member || member.seat === null) return false;
  member.seat = null;
  member.micMuted = true;
  member.speaking = false;
  return true;
}

export function releaseRoomMicSeat(roomId: string, userId: string) {
  commitRoomChange(roomId, (snapshot) => releaseMicSeatInSnapshot(snapshot, userId));
  return readRoomSnapshot(roomId);
}

export function setMemberMicInSnapshot(snapshot: RoomSnapshot, userId: string, muted: boolean) {
  const member = snapshot.members.find((entry) => entry.id === userId);
  if (!member || member.seat === null || member.micMuted === muted) return false;
  member.micMuted = muted;
  member.speaking = false;
  return true;
}

export function setRoomMemberMic(roomId: string, userId: string, muted: boolean) {
  commitRoomChange(roomId, (snapshot) => setMemberMicInSnapshot(snapshot, userId, muted));
  return readRoomSnapshot(roomId);
}

export function setMemberSpeakingInSnapshot(snapshot: RoomSnapshot, userId: string, speaking: boolean) {
  const member = snapshot.members.find((entry) => entry.id === userId);
  if (!member || member.seat === null || member.micMuted || member.speaking === speaking) return false;
  member.speaking = speaking;
  return true;
}

export function setRoomMemberSpeaking(roomId: string, userId: string, speaking: boolean) {
  commitRoomChange(roomId, (snapshot) => setMemberSpeakingInSnapshot(snapshot, userId, speaking));
  return readRoomSnapshot(roomId);
}

export function appendRoomMessageInSnapshot(
  snapshot: RoomSnapshot,
  userId: string,
  message: { kind: RoomMessage["kind"]; text?: string; imageUrl?: string },
  now: number,
) {
  const member = snapshot.members.find((entry) => entry.id === userId);
  if (!member || member.chatMuted || member.banned || snapshot.chatPermission === "off") return false;
  if (snapshot.chatPermission === "seated" && member.seat === null) return false;
  const text = message.text?.trim();
  if (!text && !message.imageUrl) return false;
  const item: RoomMessage = {
    id: makeId(),
    userId,
    displayName: member.displayName,
    level: member.level,
    kind: message.kind,
    createdAt: now,
    ...(text ? { text } : {}),
    ...(message.imageUrl ? { imageUrl: message.imageUrl } : {}),
  };
  snapshot.messages = [...snapshot.messages.slice(-199), item];
  return true;
}

export function appendRoomMessage(
  roomId: string,
  userId: string,
  message: { kind: RoomMessage["kind"]; text?: string; imageUrl?: string },
) {
  const accepted = commitRoomChange(roomId, (snapshot) => appendRoomMessageInSnapshot(snapshot, userId, message, Date.now()));
  return { accepted, snapshot: readRoomSnapshot(roomId) };
}

export function sendGiftInSnapshot(snapshot: RoomSnapshot, transaction: Omit<GiftTransaction, "createdAt">, now: number) {
  if (snapshot.giftTransactions.some((entry) => entry.id === transaction.id)) return false;
  const sender = snapshot.members.find((member) => member.id === transaction.senderId);
  const receiver = snapshot.members.find((member) => member.id === transaction.receiverId);
  if (!sender || !receiver || transaction.senderId === transaction.receiverId || transaction.amount <= 0) return false;
  const balance = snapshot.balances[transaction.senderId] ?? DEFAULT_ROOM_BALANCE;
  if (balance < transaction.amount) return false;
  snapshot.balances[transaction.senderId] = balance - transaction.amount;
  snapshot.giftEarnings[transaction.receiverId] = (snapshot.giftEarnings[transaction.receiverId] ?? 0) + transaction.amount;
  snapshot.giftTransactions = [...snapshot.giftTransactions, { ...transaction, createdAt: now }];
  snapshot.messages = [...snapshot.messages.slice(-199), {
    id: makeId(),
    userId: sender.id,
    displayName: sender.displayName,
    level: sender.level,
    kind: "gift",
    giftIcon: transaction.giftIcon,
    giftName: transaction.giftName,
    text: `sent ${transaction.giftName} to ${receiver.displayName}`,
    createdAt: now,
  }];
  return true;
}

export function sendRoomGift(roomId: string, transaction: Omit<GiftTransaction, "createdAt">) {
  const accepted = commitRoomChange(roomId, (snapshot) => sendGiftInSnapshot(snapshot, transaction, Date.now()));
  return { accepted, snapshot: readRoomSnapshot(roomId) };
}

export function toggleFollowInSnapshot(snapshot: RoomSnapshot, actorId: string, targetId: string) {
  if (actorId === targetId) return false;
  const current = snapshot.followedByUser[actorId] ?? [];
  snapshot.followedByUser[actorId] = current.includes(targetId)
    ? current.filter((id) => id !== targetId)
    : [...current, targetId];
  return true;
}

export function toggleBlockInSnapshot(snapshot: RoomSnapshot, actorId: string, targetId: string) {
  if (actorId === targetId) return false;
  const current = snapshot.blockedByUser[actorId] ?? [];
  snapshot.blockedByUser[actorId] = current.includes(targetId)
    ? current.filter((id) => id !== targetId)
    : [...current, targetId];
  return true;
}

export function toggleRoomFollow(roomId: string, actorId: string, targetId: string) {
  commitRoomChange(roomId, (snapshot) => toggleFollowInSnapshot(snapshot, actorId, targetId));
  return readRoomSnapshot(roomId);
}

export function toggleRoomBlock(roomId: string, actorId: string, targetId: string) {
  commitRoomChange(roomId, (snapshot) => toggleBlockInSnapshot(snapshot, actorId, targetId));
  return readRoomSnapshot(roomId);
}

export function addRoomReport(roomId: string, report: Omit<RoomReport, "id" | "createdAt">) {
  commitRoomChange(roomId, (snapshot) => {
    if (!snapshot.members.some((member) => member.id === report.reporterId) || report.reporterId === report.targetId) return false;
    snapshot.reports = [...snapshot.reports, { ...report, id: makeId(), createdAt: Date.now() }];
    return true;
  });
  return readRoomSnapshot(roomId);
}

export function sendRoomDirectMessage(roomId: string, senderId: string, receiverId: string, text: string) {
  const cleanText = text.trim();
  const accepted = commitRoomChange(roomId, (snapshot) => sendDirectMessageInSnapshot(snapshot, senderId, receiverId, cleanText, Date.now()));
  return { accepted, snapshot: readRoomSnapshot(roomId) };
}

export function sendDirectMessageInSnapshot(
  snapshot: RoomSnapshot,
  senderId: string,
  receiverId: string,
  text: string,
  now: number,
) {
  const cleanText = text.trim();
  const sender = snapshot.members.find((member) => member.id === senderId);
  const receiver = snapshot.members.find((member) => member.id === receiverId);
  if (!cleanText || !sender || !receiver || senderId === receiverId) return false;
  if ((snapshot.blockedByUser[senderId] ?? []).includes(receiverId) || (snapshot.blockedByUser[receiverId] ?? []).includes(senderId)) return false;
  if (receiver.directMessagePermission === "closed") return false;
  if (receiver.directMessagePermission === "followers" && !(snapshot.followedByUser[senderId] ?? []).includes(receiverId)) return false;
  snapshot.directMessages = [...snapshot.directMessages, {
    id: makeId(),
    senderId,
    receiverId,
    senderName: sender.displayName,
    receiverName: receiver.displayName,
    text: cleanText,
    createdAt: now,
  }];
  return true;
}

export function moderateRoomMemberInSnapshot(snapshot: RoomSnapshot, actorId: string, targetId: string) {
  const actor = snapshot.members.find((member) => member.id === actorId);
  if (!actor || (actor.role !== "host" && actor.role !== "moderator") || actorId === targetId) return false;
  const target = snapshot.members.find((member) => member.id === targetId);
  if (!target) return false;
  target.seat = null;
  target.micMuted = true;
  target.speaking = false;
  return true;
}

export function moderateRoomMember(roomId: string, actorId: string, targetId: string) {
  const accepted = commitRoomChange(roomId, (snapshot) => moderateRoomMemberInSnapshot(snapshot, actorId, targetId));
  return { accepted, snapshot: readRoomSnapshot(roomId) };
}

export function updateRoomMemberProfile(roomId: string, userId: string, patch: Partial<Pick<RoomIdentity, "displayName" | "level" | "badge" | "avatarUrl" | "role">>) {
  commitRoomChange(roomId, (snapshot) => {
    const member = snapshot.members.find((entry) => entry.id === userId);
    if (!member) return false;
    Object.assign(member, patch);
    return true;
  });
  return readRoomSnapshot(roomId);
}