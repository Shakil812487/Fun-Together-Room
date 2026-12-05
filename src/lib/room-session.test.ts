import { strict as assert } from "node:assert";
import { describe, it } from "node:test";
import {
  claimMicSeatInSnapshot,
  createEmptyRoomSnapshot,
  joinRoomMemberInSnapshot,
  leaveRoomMemberInSnapshot,
  setMemberMicInSnapshot,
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

    assert.equal(snapshot.members.length, 1);
    assert.equal(Object.keys(snapshot.members[0]?.tabs ?? {}).length, 2);
  });

  it("does not allow a second user to claim an occupied seat", () => {
    const snapshot = createEmptyRoomSnapshot();
    joinRoomMemberInSnapshot(snapshot, identity("user-a"), "tab-a", 100);
    joinRoomMemberInSnapshot(snapshot, identity("user-b"), "tab-b", 100);

    assert.equal(claimMicSeatInSnapshot(snapshot, "user-a", 2, true), true);
    assert.equal(claimMicSeatInSnapshot(snapshot, "user-b", 2, true), false);
    assert.equal(snapshot.members.find((member) => member.id === "user-a")?.seat, 2);
  });

  it("keeps seat and microphone state when a second tab rejoins", () => {
    const snapshot = createEmptyRoomSnapshot();
    joinRoomMemberInSnapshot(snapshot, identity("user-a"), "tab-a", 100);
    assert.equal(claimMicSeatInSnapshot(snapshot, "user-a", 7, true), true);
    assert.equal(setMemberMicInSnapshot(snapshot, "user-a", false), true);

    joinRoomMemberInSnapshot(snapshot, identity("user-a"), "tab-b", 200);

    assert.equal(snapshot.members.length, 1);
    assert.equal(snapshot.members[0]?.seat, 7);
    assert.equal(snapshot.members[0]?.micMuted, false);
    assert.equal(leaveRoomMemberInSnapshot(snapshot, "user-a", "tab-a"), true);
    assert.equal(snapshot.members[0]?.seat, 7);
    assert.equal(leaveRoomMemberInSnapshot(snapshot, "user-a", "tab-b"), true);
    assert.equal(snapshot.members.length, 0);
  });

  it("rejects a seat claim when permission is denied", () => {
    const snapshot = createEmptyRoomSnapshot();
    joinRoomMemberInSnapshot(snapshot, identity("user-a"), "tab-a", 100);

    assert.equal(claimMicSeatInSnapshot(snapshot, "user-a", 3, false), false);
    assert.equal(snapshot.members[0]?.seat, null);
  });

  it("releases a departing user's seat without deleting gift history", () => {
    const snapshot = createEmptyRoomSnapshot();
    joinRoomMemberInSnapshot(snapshot, identity("sender"), "tab-a", 100);
    joinRoomMemberInSnapshot(snapshot, identity("receiver"), "tab-b", 100);
    claimMicSeatInSnapshot(snapshot, "sender", 5, true);
    snapshot.balances.sender = 100;

    assert.equal(sendGiftInSnapshot(snapshot, {
      id: "gift-1",
      senderId: "sender",
      receiverId: "receiver",
      giftId: "rose",
      giftName: "Rose",
      giftIcon: "🌹",
      amount: 10,
    }, 200), true);
    leaveRoomMemberInSnapshot(snapshot, "sender", "tab-a");

    assert.equal(snapshot.members.some((member) => member.id === "sender"), false);
    assert.equal(snapshot.giftTransactions.length, 1);
    assert.equal(snapshot.balances.sender, 90);
    assert.equal(snapshot.giftEarnings.receiver, 10);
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

    assert.equal(sendGiftInSnapshot(snapshot, transaction, 200), true);
    assert.equal(sendGiftInSnapshot(snapshot, transaction, 201), false);
    assert.equal(snapshot.giftTransactions.length, 1);
    assert.equal(snapshot.balances.sender, 90);
  });
});