import type { PetProfile } from "@petepet/types";
import { careDraft, localMinute } from "./care";

type Pet = Pick<PetProfile, "id" | "name" | "species" | "isArchived">;
export interface Proposal {
  pet: Pet;
  kind: string;
  title: string;
}

function normal(text: string) {
  return text.trim().toLowerCase().replace(/’/g, "'").replace(/\s+/g, " ");
}

export function proposeCare(input: string, household: Pet[]) {
  const pets = household.filter((p) => !p.isArchived);
  const clauses = normal(input)
    .split(/[,.;\n]+|\band\b/)
    .map((s) => s.trim().replace(/^i /, ""))
    .filter(Boolean);
  if (!clauses.length || clauses.length > 12 || input.length > 500)
    throw Error("Enter between one and twelve short care notes.");
  const proposals: Proposal[] = [];
  for (const clause of clauses) {
    const matches: Proposal[] = [];
    for (const pet of pets) {
      const name = normal(pet.name);
      const add = (kind: string, title: string) =>
        matches.push({ pet, kind, title });
      if (clause === "fed " + name) add("Meal", "Meal served");
      if (
        clause === "changed " + name + "'s water" ||
        clause === "refilled " + name + "'s water"
      )
        add("Task", "Fresh water provided");
      if (clause === "brushed " + name) add("Grooming", "Brushing");
      if (clause === "bathed " + name) add("Grooming", "Bath");
      if (clause === "trained " + name) add("Training", "Training session");
      if (clause === "cleaned " + name + "'s litter box")
        add("Grooming", "Litter box cleaned");
      if (
        clause === "cleaned " + name + "'s tank" ||
        (clause === "cleaned the tank" &&
          ["fish", "turtle", "amphibian"].includes(pet.species))
      )
        add("Habitat", "Tank cleaned");
    }
    if (matches.length !== 1)
      throw Error(
        "Please clarify “" + clause + "”. Use one unique pet name per action.",
      );
    const match = matches[0];
    if (
      proposals.some(
        (p) => p.pet.id === match.pet.id && p.title === match.title,
      )
    )
      throw Error("The same action appears twice. Check your note.");
    proposals.push(match);
  }
  return proposals;
}

export function proposalRows(proposals: Proposal[], when = localMinute()) {
  return proposals.map((p) => ({
    ...careDraft(p.kind, p.title, when, "", true),
    pet_id: p.pet.id,
  }));
}
