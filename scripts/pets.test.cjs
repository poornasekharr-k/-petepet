const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { createClient } = require("@supabase/supabase-js");
const {
  validatePetInput,
  mapPet,
  petValues,
  displayWeight,
  PET_SPECIES,
  COMMON_BREEDS,
} = require("@petepet/shared");

const pet = {
  name: "PetePet QA",
  species: "cat",
  breed: "Mixed breed",
  sex: "unknown",
  weightUnit: "lb",
  weightKg: 12,
  neuteringStatus: "unknown",
};

test("species, custom breeds and invalid payloads", () => {
  for (const { value: species } of PET_SPECIES) {
    for (const breed of [...COMMON_BREEDS[species], "Custom variety"]) {
      assert.ok(validatePetInput({ ...pet, species, breed }).valid);
    }
  }
  for (const invalid of [
    null,
    {},
    { name: " " },
    { breed: 1 },
    { sex: "invalid" },
    { birthDate: "2025-02-29" },
    { weightKg: Infinity },
    { allergies: [1] },
    { species: "invalid" },
  ]) {
    assert.equal(
      validatePetInput(
        invalid && Object.keys(invalid).length
          ? { ...pet, ...invalid }
          : invalid,
      ).valid,
      false,
    );
  }
});

test("editing pounds preserves stored kilograms", () => {
  const values = petValues("owner", pet);
  const loaded = mapPet(values);
  assert.equal(loaded.ownerId, "owner");
  assert.equal(loaded.weightKg, 5.443);
  assert.equal(
    petValues("owner", { ...pet, weightKg: Number(displayWeight(loaded)) })
      .weight_kg,
    loaded.weightKg,
  );
});

// Opt in with two dedicated, confirmed test accounts. Never use an admin key.
test(
  "live owner CRUD, active selection and private storage isolation",
  {
    skip: process.env.PETEPET_LIVE !== "1",
  },
  async () => {
    const env = process.env;
    assert.equal(
      env.SUPABASE_URL?.replace(/\/$/, ""),
      "https://eokzmqwaoousmhmgcsrn.supabase.co",
    );
    assert.ok(env.SUPABASE_PUBLISHABLE_KEY?.startsWith("sb_publishable_"));
    async function login(label) {
      const client = createClient(
        env.SUPABASE_URL,
        env.SUPABASE_PUBLISHABLE_KEY,
        {
          auth: { persistSession: false, autoRefreshToken: false },
        },
      );
      const email = env["PET_TEST_EMAIL_" + label],
        password = env["PET_TEST_PASSWORD_" + label];
      assert.ok(email && password, "Missing dedicated test credentials");
      const { data, error } = await client.auth.signInWithPassword({
        email,
        password,
      });
      assert.ifError(error);
      return {
        client,
        id: data.user.id,
        photos: client.storage.from("pet-photos"),
      };
    }
    function ok(result) {
      assert.ifError(result.error);
      return result.data;
    }
    const a = await login("A"),
      b = await login("B");
    assert.notEqual(a.id, b.id);
    const rows = a.client.from("pets"),
      other = b.client.from("pets");
    const profile = a.client.from("profiles");
    const previous = ok(
      await profile.select("active_pet_id").eq("id", a.id).single(),
    ).active_pet_id;
    const created = ok(
      await rows
        .insert([
          petValues(a.id, pet),
          petValues(a.id, { ...pet, name: "QA two" }),
        ])
        .select("id"),
    );
    const id = created[0].id,
      path = a.id + "/" + id;
    const bytes = readFileSync("assets/animals/errors/shocked-cat.webp");
    try {
      assert.equal(created.length, 2);
      const care = a.client.from("care_events");
      const otherCare = b.client.from("care_events");
      const due = new Date().toISOString();
      const batch = ["Meal", "Vaccination", "Medication", "Expense"].map(
        (kind) => ({
          kind,
          pet_id: id,
          title: "Synthetic " + kind,
          due_at: due,
          amount: kind === "Expense" ? 10 : null,
        }),
      );
      const events = ok(await care.insert(batch).select("*"));
      assert.equal(events.length, batch.length);
      assert.deepEqual(ok(await otherCare.select("id").eq("pet_id", id)), []);
      assert.deepEqual(
        ok(
          await otherCare
            .update({ completed_at: due })
            .eq("pet_id", id)
            .select("id"),
        ),
        [],
      );
      assert.deepEqual(
        ok(await otherCare.delete().eq("pet_id", id).select("id")),
        [],
      );
      assert.ok(
        (await otherCare.insert({ ...batch[0], title: "Cross-owner test" }))
          .error,
      );
      const medication = events.find((row) => row.kind === "Medication");
      const complete = () =>
        care
          .update({ completed_at: due })
          .eq("id", medication.id)
          .eq("updated_at", medication.updated_at)
          .is("completed_at", null)
          .select("id");
      const results = await Promise.all([complete(), complete()]);
      assert.equal(results.map(ok).flat().length, 1);
      const conflict = await care.insert([
        { ...batch[0], title: "Rollback test" },
        batch[0],
      ]);
      assert.equal(conflict.error?.code, "23505");
      assert.equal(
        ok(await care.select("id").eq("pet_id", id)).length,
        batch.length,
      );
      ok(
        await rows.update({ name: "QA edited" }).eq("id", id).select().single(),
      );
      assert.equal(
        ok(await rows.select("name").eq("id", id).single()).name,
        "QA edited",
      );
      assert.deepEqual(ok(await other.select().eq("id", id)), []);
      assert.deepEqual(
        ok(await other.update({ name: "blocked" }).eq("id", id).select()),
        [],
      );
      assert.deepEqual(ok(await other.delete().eq("id", id).select()), []);
      assert.ok((await other.insert(petValues(a.id, pet))).error);
      for (const item of created) {
        ok(
          await profile
            .update({ active_pet_id: item.id })
            .eq("id", a.id)
            .select()
            .single(),
        );
        assert.equal(
          ok(await profile.select("active_pet_id").eq("id", a.id).single())
            .active_pet_id,
          item.id,
        );
      }
      assert.ok(
        (
          await b.client
            .from("profiles")
            .update({ active_pet_id: id })
            .eq("id", b.id)
        ).error,
      );
      ok(await a.photos.upload(path, bytes, { contentType: "image/webp" }));
      ok(await a.photos.download(path));
      ok(
        await rows
          .update({ is_archived: true })
          .eq("id", id)
          .select("id")
          .single(),
      );
      assert.ok(
        (await care.insert({ ...batch[0], title: "Archived test" })).error,
      );
      ok(
        await rows
          .update({ is_archived: false })
          .eq("id", id)
          .select("id")
          .single(),
      );
      assert.ok((await b.photos.download(path)).error);
      assert.ok((await b.photos.createSignedUrl(path, 60)).error);
      assert.ok(
        (await b.photos.update(path, bytes, { contentType: "image/webp" }))
          .error,
      );
      await b.photos.remove([path]);
      ok(await a.photos.download(path));
    } finally {
      const cleanup = await Promise.all([
        profile.update({ active_pet_id: previous }).eq("id", a.id),
        a.photos.remove([path]),
      ]);
      const deleted = await rows
        .delete()
        .in(
          "id",
          created.map((row) => row.id),
        )
        .select("id");
      await Promise.all([
        a.client.auth.signOut({ scope: "local" }),
        b.client.auth.signOut({ scope: "local" }),
      ]);
      assert.equal(ok(deleted).length, 2);
      cleanup.forEach(ok);
    }
  },
);
