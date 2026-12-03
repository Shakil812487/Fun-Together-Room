import { describe, expect, it } from "bun:test";
import {
  claimMicSeatInSnapshot,
  createEmptyRoomSnapshot,
  joinRoomMemberInSnapshot,
  leaveRoomMemberInSnapshot,
  sendGiftInSnapshot,
  type RoomIdentity,
} from "./room-session";

function identity(id: string): RoomIdentity {
  return {
    id,
    publicId: `FT-${id}`,
    displayName: id,
    level: 1,
    badge: null,
    avatarUrl: null,
    role: "member",
  };
}

describe("room session rules", () => {
  it("keeps one member entry when the same user joins again", () => {
    const snapshot = createEmptyRoomSnapshot();
    joinRoomMemberInSnapshot(snapshot, identity("user-a"), "tab-a", 100);
    joinRoomMemberInSnapshot(snapshot, identity("user-a"), "tab-b", 200);

    expect(snapshot.members).toHaveLength(1);
    expect(Object.keys(snapshot.members[0]?.tabs ?? {})).toHaveLength(2);
  });

  it("does not allow a second user to claim an occupied seat", () => {
    const snapshot = createEmptyRoomSnapshot();
    joinRoomMemberInSnapshot(snapshot, identity("user-a"), "tab-a", 100);
    joinRoomMemberInSnapshot(snapshot, identity("user-b"), "tab-b", 100);

    expect(claimMicSeatInSnapshot(snapshot, "user-a", 2, true)).toBe(true);
    expect(claimMicSeatInSnapshot(snapshot, "user-b", 2, true)).toBe(false);
    expect(snapshot.members.find((member) => member.id === "user-a")?.seat).toBe(2);
  });

  it("releases a departing user's seat without deleting gift history", () => {
    const snapshot = createEmptyRoomSnapshot();
    joinRoomMemberInSnapshot(snapshot, identity("sender"), "tab-a", 100);
    joinRoomMemberInSnapshot(snapshot, identity("receiver"), "tab-b", 100);
    claimMicSeatInSnapshot(snapshot, "sender", 5, true);
    snapshot.balances.sender = 100;

    expect(sendGiftInSnapshot(snapshot, {
      id: "gift-1",
      senderId: "sender",
      receiverId: "receiver",
      giftId: "rose",
      giftName: "Rose",
      giftIcon: "🌹",
      amount: 10,
    }, 200)).toBe(true);
    leaveRoomMemberInSnapshot(snapshot, "sender", "tab-a");

    expect(snapshot.members.some((member) => member.id === "sender")).toBe(false);
    expect(snapshot.giftTransactions).toHaveLength(1);
    expect(snapshot.balances.sender).toBe(90);
    expect(snapshot.giftEarnings.receiver).toBe(10);
  });

  it("does not execute the same gift transaction twice", () => {
    const snapshot = createEmptyRoomSnapshot();
    joinRoomMemberInSnapshot(snapshot, identity("sender"), "tab-a", 100);
    joinRoomMemberInSnapshot(snapshot, identity("receiver"), "tab-b", 100);
    snapshot.balances.sender = 100;
    const transaction = {
      id: "gift-once",
      senderId: "sender",
      receiverId: "receiver",
      giftId: "rose",
      giftName: "Rose",
      giftIcon: "🌹",
      amount: 10,
    };

    expect(sendGiftInSnapshot(snapshot, transaction, 200)).toBe(true);
    expect(sendGiftInSnapshot(snapshot, transaction, 201)).toBe(false);
    expect(snapshot.giftTransactions).toHaveLength(1);
    expect(snapshot.balances.sender).toBe(90);
  });
});