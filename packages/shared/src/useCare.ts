import { useCallback, useEffect, useRef, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { CareEvent } from "@petepet/types";
import type { PetProfile } from "@petepet/types";
import { proposeCare, proposalRows, type Proposal } from "./autopilot";
import {
  careDraft,
  careSummary,
  localMinute,
  localInstant,
  occurrences,
  type Schedule,
} from "./care";

export function useCare(client: SupabaseClient | null, petId: string) {
  const [rows, setRows] = useState<CareEvent[]>([]);
  const [kind, setKind] = useState("Meal");
  const [schedule, setSchedule] = useState<Schedule>("Once");
  const [note, setNote] = useState("");
  const [review, setReview] = useState<{
    items: Proposal[];
    when: string;
  } | null>(null);
  const [title, setTitle] = useState("");
  const [when, setWhen] = useState(() => localMinute());
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(true);
  const lock = useRef(false);
  const load = useCallback(async () => {
    if (!client) throw Error("Sign in again to load care.");
    const items: CareEvent[] = [];
    for (;;) {
      const result = await client
        .from("care_events")
        .select("*")
        .eq("pet_id", petId)
        .order("id")
        .range(items.length, items.length + 199);
      if (result.error)
        throw Error(
          "Cannot refresh care. Check your connection before retrying.",
        );
      items.push(...result.data);
      if (result.data.length < 200) break;
    }
    setRows(items);
  }, [client, petId]);
  async function perform(action: () => Promise<void>) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Could not confirm changes. Refresh to check.",
      );
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  useEffect(() => {
    void perform(load);
  }, [load]);
  function save(done: boolean) {
    return perform(async () => {
      const draft = careDraft(kind, title, when, value, done);
      const batch = occurrences(draft, schedule).map((item) => ({
        ...item,
        pet_id: petId,
      }));
      const result = await client
        ?.from("care_events")
        .insert(batch)
        .select("id");
      if (result?.data?.length !== batch.length)
        throw Error(
          "Save unconfirmed or duplicate. Refresh and check history before retrying.",
        );
      setSchedule("Once");
      setTitle("");
      setValue("");
      setWhen(localMinute());
      await load();
    });
  }
  function update(row: CareEvent, change: number | string = 0) {
    return perform(async () => {
      const patch =
        typeof change === "string"
          ? { due_at: localInstant(change) }
          : change
            ? {
                due_at: new Date(
                  Math.max(Date.now(), Date.parse(row.due_at)) + change * 60000,
                ).toISOString(),
              }
            : { completed_at: new Date().toISOString() };
      const result = await client
        ?.from("care_events")
        .update(patch)
        .eq("pet_id", petId)
        .eq("id", row.id)
        .eq("updated_at", row.updated_at)
        .is("completed_at", null)
        .select("id")
        .single();
      await load();
      if (!result?.data)
        throw Error("Change unconfirmed. Check current history.");
    });
  }
  function preview(household: PetProfile[]) {
    return perform(async () => {
      const items = proposeCare(note, household);
      setReview({ items, when: localMinute() });
    });
  }
  function confirm(household: PetProfile[]) {
    return perform(async () => {
      if (!review) return;
      const items = proposeCare(note, household);
      if (
        items.some(
          (p, i) =>
            p.pet.id !== review.items[i]?.pet.id ||
            p.title !== review.items[i]?.title,
        )
      )
        throw Error("The household changed. Review your note again.");
      const batch = proposalRows(items, review.when);
      const result = await client
        ?.from("care_events")
        .insert(batch)
        .select("id");
      if (result?.data?.length !== batch.length)
        throw Error(
          "Save unconfirmed. Refresh each pet’s history before retrying.",
        );
      setNote("");
      setReview(null);
      await load();
    });
  }
  return {
    rows,
    ...careSummary(rows),
    note,
    setNote,
    review,
    preview,
    confirm,
    cancel: () => setReview(null),
    schedule,
    setSchedule,
    kind,
    setKind,
    title,
    setTitle,
    when,
    setWhen,
    value,
    setValue,
    error,
    busy,
    save,
    update,
    refresh: () => perform(load),
  };
}
