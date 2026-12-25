export type AppPlatform = "web" | "ios" | "android" | "server";

export type ModuleStatus = "planned" | "in-progress" | "completed";

export interface AppModuleDescriptor {
  id: number;
  slug: string;
  name: string;
  status: ModuleStatus;
}

export type PetSpeciesCategory =
  | "dog"
  | "cat"
  | "bird"
  | "fish"
  | "small_mammal"
  | "reptile"
  | "amphibian"
  | "other";
