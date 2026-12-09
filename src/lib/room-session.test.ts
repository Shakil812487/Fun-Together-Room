import { strict as assert } from "node:assert";
import { describe, it } from "node:test";
import {
  claimMicSeatInSnapshot,
  createEmptyRoomSnapshot,
  appendRoomMessageInSnapshot,
  joinRoomMemberInSnapshot,
  leaveRoomMemberInSnapshot,
  moderateRoomMemberInSnapshot,
  sendDirectMessageInSnapshot,
  setMemberMicInSnapshot,
  sendGiftInSnapshot,
  toggleFollowInSnapshot,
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

  it("starts new room members with no demo coins and prevents unfunded gifts", () => {
    const snapshot = createEmptyRoomSnapshot();
    joinRoomMemberInSnapshot(snapshot, identity("sender"), "tab-a", 100);
    joinRoomMemberInSnapshot(snapshot, identity("receiver"), "tab-b", 100);

    assert.equal(snapshot.balances.sender, 0);
    assert.equal(sendGiftInSnapshot(snapshot, {
      id: "unfunded-gift",
      senderId: "sender",
      receiverId: "receiver",
      giftId: "rose",
      giftName: "Rose",
      giftIcon: "🌹",
      amount: 10,
    }, 200), false);
    assert.equal(snapshot.giftTransactions.length, 0);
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

  it("allows followers-only private messages only when the sender follows the recipient", () => {
    const snapshot = createEmptyRoomSnapshot();
    joinRoomMemberInSnapshot(snapshot, identity("sender"), "tab-a", 100);
    joinRoomMemberInSnapshot(snapshot, identity("receiver"), "tab-b", 100);
    const receiver = snapshot.members.find((member) => member.id === "receiver");
    assert.ok(receiver);
    receiver.directMessagePermission = "followers";

    assert.equal(sendDirectMessageInSnapshot(snapshot, "sender", "receiver", "Hello", 200), false);
    assert.equal(toggleFollowInSnapshot(snapshot, "sender", "receiver"), true);
    assert.equal(sendDirectMessageInSnapshot(snapshot, "sender", "receiver", "Hello", 201), true);
    assert.equal(snapshot.directMessages[0]?.text, "Hello");
    assert.equal(toggleFollowInSnapshot(snapshot, "sender", "receiver"), true);
    assert.equal(sendDirectMessageInSnapshot(snapshot, "sender", "receiver", "Again", 202), false);
  });

  it("stores room emoji and sticker messages for same-origin room updates", () => {
    const snapshot = createEmptyRoomSnapshot();
    joinRoomMemberInSnapshot(snapshot, identity("user-a"), "tab-a", 100);

    assert.equal(appendRoomMessageInSnapshot(snapshot, "user-a", { kind: "emoji", text: "💖" }, 200), true);
    assert.equal(appendRoomMessageInSnapshot(snapshot, "user-a", { kind: "sticker", text: "🐉" }, 201), true);
    assert.deepEqual(snapshot.messages.map((message) => [message.kind, message.text]), [["emoji", "💖"], ["sticker", "🐉"]]);
  });

  it("lets hosts and moderators remove another member from the mic without muting chat", () => {
    const snapshot = createEmptyRoomSnapshot();
    joinRoomMemberInSnapshot(snapshot, { ...identity("host"), role: "host" }, "tab-a", 100);
    joinRoomMemberInSnapshot(snapshot, identity("member"), "tab-b", 100);
    const target = snapshot.members.find((member) => member.id === "member");
    assert.ok(target);
    target.seat = 4;
    target.micMuted = false;
    target.speaking = true;

    assert.equal(moderateRoomMemberInSnapshot(snapshot, "member", "host"), false);
    assert.equal(moderateRoomMemberInSnapshot(snapshot, "host", "member"), true);
    assert.equal(target.seat, null);
    assert.equal(target.micMuted, true);
    assert.equal(target.speaking, false);
    assert.equal(target.chatMuted, false);
  });
});