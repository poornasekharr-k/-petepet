const { test } = require("node:test");
const assert = require("node:assert/strict");
const { proposeCare, proposalRows } = require("@petepet/shared");
const pets = ["Bruno", "Kitty", "Bubbles"].map((name, id) => ({
  name,
  id: String(id),
  species: ["dog", "cat", "fish"][id],
  isArchived: false,
}));
test("review separates pets and water replacement from water consumption", () => {
  const plan = proposeCare(
    "I fed Bruno, changed Kitty’s water and cleaned the tank.",
    pets,
  );
  assert.deepEqual(
    plan.map((p) => p.kind),
    ["Meal", "Task", "Habitat"],
  );
  const rows = proposalRows(plan, "2025-01-01T10:00");
  assert.deepEqual(
    rows.map((r) => r.pet_id),
    ["0", "1", "2"],
  );
  assert.ok(
    rows.every((r) => r.amount === null && r.completed_at === r.due_at),
  );
});
test("rejects ambiguity, duplicate actions, medical input, negatives and archived pets", () => {
  for (const note of [
    "fed Bruno and fed Bruno",
    "I did not feed Bruno",
    "gave Bruno medication",
    "fed Bruno, something else",
    "fed Nobody",
  ]) {
    assert.throws(() => proposeCare(note, pets));
  }
  assert.throws(() =>
    proposeCare("fed Bruno", [...pets, { ...pets[0], id: "3" }]),
  );
  assert.throws(() =>
    proposeCare("cleaned the tank", [...pets, { ...pets[2], id: "4" }]),
  );
  assert.throws(() =>
    proposeCare("fed Bruno", [{ ...pets[0], isArchived: true }]),
  );
});
