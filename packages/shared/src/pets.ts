import type {
  PetInput,
  PetProfile,
  PetSpecies,
  PetValidationResult,
  WeightUnit,
} from "@petepet/types";

export const PET_SPECIES: readonly {
  value: PetSpecies;
  label: string;
  emoji: string;
}[] = [
  { value: "dog", label: "Dog", emoji: "🐕" },
  { value: "cat", label: "Cat", emoji: "🐈" },
  { value: "bird", label: "Bird", emoji: "🦜" },
  { value: "rabbit", label: "Rabbit", emoji: "🐇" },
  { value: "hamster", label: "Hamster", emoji: "🐹" },
  { value: "fish", label: "Fish", emoji: "🐟" },
  { value: "reptile", label: "Reptile", emoji: "🦎" },
  { value: "amphibian", label: "Amphibian", emoji: "🐸" },
  { value: "other", label: "Other", emoji: "🐾" },
] as const;

export const COMMON_BREEDS: Record<PetSpecies, readonly string[]> = {
  dog: [
    "Mixed breed",
    "Labrador Retriever",
    "Golden Retriever",
    "German Shepherd",
    "Beagle",
    "Poodle",
    "Shih Tzu",
    "Indian Pariah",
  ],
  cat: [
    "Mixed breed",
    "Domestic Shorthair",
    "Persian",
    "Siamese",
    "Maine Coon",
    "Ragdoll",
    "British Shorthair",
  ],
  bird: ["Budgie", "Cockatiel", "Lovebird", "Parrot", "Finch", "Canary"],
  rabbit: [
    "Mixed breed",
    "Lionhead",
    "Netherland Dwarf",
    "Mini Lop",
    "Dutch",
    "Holland Lop",
  ],
  hamster: ["Syrian", "Dwarf Campbell", "Dwarf Winter White", "Roborovski"],
  fish: ["Goldfish", "Betta", "Guppy", "Tetra", "Molly", "Koi"],
  reptile: [
    "Bearded Dragon",
    "Leopard Gecko",
    "Corn Snake",
    "Ball Python",
    "Turtle",
    "Iguana",
  ],
  amphibian: [
    "African Dwarf Frog",
    "Fire-bellied Toad",
    "Axolotl",
    "Tree Frog",
  ],
  other: ["Mixed", "Unknown"],
};

export function normalizeWeightToKg(weight: number, unit: WeightUnit): number {
  return unit === "lb"
    ? Number((weight * 0.45359237).toFixed(3))
    : Number(weight.toFixed(3));
}

export function validatePetInput(input: PetInput): PetValidationResult {
  const errors: Record<string, string> = {};
  if (
    !input ||
    typeof input.name !== "string" ||
    typeof input.breed !== "string" ||
    [
      input.customBreed,
      input.birthDate,
      input.adoptionDate,
      input.notes,
      input.photoUrl,
      input.approximateAge,
    ].some((v) => v !== undefined && typeof v !== "string") ||
    [input.allergies, input.existingConditions].some(
      (v) =>
        v !== undefined &&
        (!Array.isArray(v) || v.some((item) => typeof item !== "string")),
    ) ||
    (input.vaccinationHistory !== undefined &&
      !Array.isArray(input.vaccinationHistory))
  ) {
    return {
      valid: false,
      errors: { fields: "Check the pet details and try again." },
    };
  }
  if (!["kg", "lb"].includes(input.weightUnit))
    errors.unit = "Choose kg or lb.";
  if (!["neutered", "not_neutered", "unknown"].includes(input.neuteringStatus))
    errors.status = "Check neutering status.";
  if (!input.name.trim()) errors.name = "Please enter your pet's name.";
  if (input.name.trim().length > 80)
    errors.name = "Pet names must be 80 characters or fewer.";
  if (!PET_SPECIES.some((item) => item.value === input.species))
    errors.species = "Choose a valid species.";
  if (!input.breed.trim())
    errors.breed = "Choose a breed or enter a custom breed.";
  if (!["male", "female", "unknown"].includes(input.sex))
    errors.sex = "Choose a valid sex.";
  if (
    input.weightKg !== undefined &&
    (!Number.isFinite(input.weightKg) ||
      input.weightKg < 0 ||
      input.weightKg > 1000)
  ) {
    errors.weight = "Weight must be between 0 and 1000.";
  }
  if (input.birthDate && !validDate(input.birthDate))
    errors.birthDate = "Enter a valid birthday.";
  if (input.adoptionDate && !validDate(input.adoptionDate))
    errors.adoptionDate = "Enter a valid adoption date.";
  return { valid: Object.keys(errors).length === 0, errors };
}

function validDate(value: string) {
  const date = new Date(value);
  return (
    Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}

export function displayWeight(pet: PetProfile) {
  if (pet.weightKg === null) return "";
  return String(
    pet.weightUnit === "lb"
      ? Number((pet.weightKg / 0.45359237).toFixed(3))
      : pet.weightKg,
  );
}

export function mapPet(row: Record<string, unknown>): PetProfile {
  return {
    id: String(row.id),
    ownerId: String(row.owner_id),
    name: String(row.name),
    species: row.species as PetProfile["species"],
    breed: String(row.breed ?? ""),
    customBreed: row.custom_breed as string | null,
    birthDate: row.birth_date as string | null,
    approximateAge: row.approximate_age as string | null,
    sex: row.sex as PetProfile["sex"],
    weightKg: row.weight_kg as number | null,
    weightUnit: row.weight_unit as PetProfile["weightUnit"],
    photoUrl: row.photo_url as string | null,
    adoptionDate: row.adoption_date as string | null,
    allergies: (row.allergies as string[] | null) ?? [],
    existingConditions: (row.existing_conditions as string[] | null) ?? [],
    neuteringStatus: row.neutering_status as PetProfile["neuteringStatus"],
    vaccinationHistory: (row.vaccination_history as unknown[] | null) ?? [],
    notes: String(row.notes ?? ""),
    isArchived: Boolean(row.is_archived),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export function petValues(
  ownerId: string,
  input: PetInput,
): Record<string, unknown> {
  const weightKg =
    input.weightKg === undefined
      ? null
      : normalizeWeightToKg(input.weightKg, input.weightUnit);
  return {
    owner_id: ownerId,
    name: input.name.trim(),
    species: input.species,
    breed: input.breed.trim(),
    custom_breed: input.customBreed?.trim() || null,
    birth_date: input.birthDate || null,
    approximate_age: input.approximateAge?.trim() || null,
    sex: input.sex,
    weight_kg: weightKg,
    weight_unit: input.weightUnit,
    photo_url: input.photoUrl?.trim() || null,
    adoption_date: input.adoptionDate || null,
    allergies: input.allergies ?? [],
    existing_conditions: input.existingConditions ?? [],
    neutering_status: input.neuteringStatus,
    vaccination_history: input.vaccinationHistory ?? [],
    notes: input.notes?.trim() || "",
  };
}
