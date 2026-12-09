import { strict as assert } from "node:assert";
import { describe, it } from "node:test";
import { normalizeRoomSeatCount } from "./room-config";

describe("room configuration rules", () => {
  it("keeps 23-seat capacity unavailable until verified access is connected", () => {
    assert.equal(normalizeRoomSeatCount(23), 20);
  });

  it("preserves supported room seat counts", () => {
    assert.equal(normalizeRoomSeatCount(12), 12);
  });
});