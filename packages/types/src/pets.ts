export type PetSpecies =
  | "dog"
  | "cat"
  | "bird"
  | "rabbit"
  | "hamster"
  | "fish"
  | "reptile"
  | "amphibian"
  | "other";

export type PetSex = "male" | "female" | "unknown";
export type WeightUnit = "kg" | "lb";
export type NeuteringStatus = "neutered" | "not_neutered" | "unknown";

export interface PetProfile {
  id: string;
  ownerId: string;
  name: string;
  species: PetSpecies;
  breed: string;
  customBreed: string | null;
  birthDate: string | null;
  approximateAge: string | null;
  sex: PetSex;
  weightKg: number | null;
  weightUnit: WeightUnit;
  photoUrl: string | null;
  adoptionDate: string | null;
  allergies: string[];
  existingConditions: string[];
  neuteringStatus: NeuteringStatus;
  vaccinationHistory: unknown[];
  notes: string;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PetInput {
  name: string;
  species: PetSpecies;
  breed: string;
  customBreed?: string;
  birthDate?: string;
  approximateAge?: string;
  sex: PetSex;
  weightKg?: number;
  weightUnit: WeightUnit;
  photoUrl?: string;
  adoptionDate?: string;
  allergies?: string[];
  existingConditions?: string[];
  neuteringStatus: NeuteringStatus;
  vaccinationHistory?: unknown[];
  notes?: string;
}

export interface PetValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}
