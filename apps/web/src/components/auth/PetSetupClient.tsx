"use client";
import { Care } from "./Care";
import { Mira } from "./Mira";
import { Identity } from "./Identity";

import { ChangeEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Archive,
  ArrowLeft,
  ArrowRight,
  LogOut,
  PawPrint,
  Plus,
  Trash2,
} from "lucide-react";
import {
  APP_INFO,
  saveDisplayName,
  AUTH_ROUTES,
  COMMON_BREEDS,
  PET_SPECIES,
  mapPet,
  petValues,
  displayWeight,
  FUNNY_DIALOGUES,
  validatePetInput,
} from "@petepet/shared";
import type { PetProfile, PetSpecies, WeightUnit } from "@petepet/types";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { InteractiveButton, PetSpeechBubble } from "@/components/pet";

interface PetSetupClientProps {
  fullName: string;
  email: string;
}

export function PetSetupClient({ fullName, email }: PetSetupClientProps) {
  const router = useRouter();
  const [accountMessage,setAccountMessage]=useState("");
  const [savingName,setSavingName]=useState(false);
  const [pets, setPets] = useState<PetProfile[]>([]);
  const [activePetId, setActivePetId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [step, setStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [species, setSpecies] = useState<PetSpecies>("dog");
  const [name, setName] = useState("");
  const [breed, setBreed] = useState("");
  const [customBreed, setCustomBreed] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [approximateAge, setApproximateAge] = useState("");
  const [sex, setSex] = useState<"male" | "female" | "unknown">("unknown");
  const [weight, setWeight] = useState("");
  const [weightUnit, setWeightUnit] = useState<WeightUnit>("kg");
  const [photo, setPhoto] = useState<File | null>(null);
  const [adoptionDate, setAdoptionDate] = useState("");
  const [allergies, setAllergies] = useState("");
  const [conditions, setConditions] = useState("");
  const [neutering, setNeutering] = useState<
    "neutered" | "not_neutered" | "unknown"
  >("unknown");
  const [vaccinations, setVaccinations] = useState("");
  const [notes, setNotes] = useState("");
  const [photoUrls, setPhotoUrls] = useState<Record<string, string>>({});
  const [editingPetId, setEditingPetId] = useState<string | null>(null);

  const [notice, setNotice] = useState("");

  const loadPets = async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    const [rows, account] = await Promise.all([
      supabase
        .from("pets")
        .select("*")
        .eq("owner_id", user.id)
        .order("created_at", { ascending: false }),
      supabase
        .from("profiles")
        .select("active_pet_id")
        .eq("id", user.id)
        .single(),
    ]);
    setLoading(false);
    if (rows.error)
      return setError("Could not load your pack. Please try again.");
    if (account.error) setError("Could not load the active pet. Please retry.");
    const mapped = rows.data.map(mapPet);
    setPets(mapped);
    setActivePetId(
      account.data?.active_pet_id ??
        mapped.find((p) => !p.isArchived)?.id ??
        null,
    );
    const signed: Record<string, string> = {};
    await Promise.all(
      mapped.map(async (pet) => {
        if (!pet.photoUrl) return;
        const result = await supabase.storage
          .from("pet-photos")
          .createSignedUrl(pet.photoUrl, 3600);
        if (result.data) signed[pet.id] = result.data.signedUrl;
        else setError("Some pet photos could not be loaded.");
      }),
    );
    setPhotoUrls(signed);
  };

  useEffect(() => {
    void loadPets();
  }, []);

  const resetRegistration = () => {
    setEditingPetId(null);
    setStep(0);
    setSpecies("dog");
    setName("");
    setBreed("");
    setCustomBreed("");
    setBirthDate("");
    setApproximateAge("");
    setSex("unknown");
    setWeight("");
    setWeightUnit("kg");
    setPhoto(null);
    setAdoptionDate("");
    setAllergies("");
    setConditions("");
    setNeutering("unknown");
    setVaccinations("");
    setNotes("");
    setError(null);
  };

  const handleLogout = async () => {
    setSigningOut(true);
    const supabase = getSupabaseBrowserClient();
    if (supabase) await supabase.auth.signOut();
    router.replace(AUTH_ROUTES.login);
    router.refresh();
  };

  const completeRegistration = async () => {
    setError(null);
    const numericWeight = weight.trim() ? Number(weight) : undefined;
    const breedValue = breed === "Custom" ? customBreed : breed;
    const input = {
      name,
      species,
      breed: breedValue,
      customBreed: breed === "Custom" ? customBreed : undefined,
      birthDate: birthDate || undefined,
      approximateAge: approximateAge || undefined,
      sex,
      weightKg: numericWeight,
      weightUnit,
      adoptionDate: adoptionDate || undefined,
      allergies: allergies
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      existingConditions: conditions
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      neuteringStatus: neutering,
      vaccinationHistory: vaccinations
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean)
        .map((vaccinationName) => ({ name: vaccinationName })),
      notes,
    };
    const validation = validatePetInput(input);
    if (!validation.valid) {
      setStep(
        validation.errors.name
          ? 1
          : validation.errors.breed
            ? 2
            : validation.errors.birthDate
              ? 3
              : validation.errors.weight
                ? 5
                : 7,
      );
      setError(
        Object.values(validation.errors)[0] ?? "Please check your pet details.",
      );
      return;
    }
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    setRegistering(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("Please sign in again.");

      const contentType = photo?.type;
      if (
        photo &&
        (photo.size > 5242880 ||
          !contentType ||
          ![
            "image/jpeg",
            "image/png",
            "image/webp",
            "image/heic",
            "image/heif",
          ].includes(contentType))
      ) {
        setStep(6);
        throw new Error("Choose a JPEG, PNG, WebP or HEIC image up to 5 MB.");
      }
      const values = petValues(user.id, input);
      delete values.photo_url;
      const table = supabase.from("pets");
      const query = editingPetId
        ? table.update(values).eq("id", editingPetId).eq("owner_id", user.id)
        : table.insert(values);
      const saved = await query.select("id,is_archived").single();
      if (saved.error)
        throw new Error("Unable to save. Check your connection and retry.");
      const savedPetId = String(saved.data.id);
      setEditingPetId(savedPetId);
      if (photo) {
        const path = user.id + "/" + savedPetId;
        const upload = await supabase.storage
          .from("pet-photos")
          .upload(path, photo, {
            contentType,
            upsert: true,
            cacheControl: "0",
          });
        if (upload.error)
          throw new Error("Profile saved. Please retry the photo upload.");
        const link = await supabase
          .from("pets")
          .update({ photo_url: path })
          .eq("id", savedPetId)
          .select("id")
          .single();
        if (link.error)
          throw new Error("Profile saved. Retry to attach the photo.");
      }
      if (!saved.data.is_archived) {
        const active = await supabase
          .from("profiles")
          .update({ active_pet_id: savedPetId })
          .eq("id", user.id)
          .select("id")
          .single();
        if (active.error) {
          resetRegistration();
          await loadPets();
          setError("Pet saved. Unable to switch active pets.");
          setRegistering(false);
          return;
        }
      }
      setNotice(
        name.trim() + " saved! " + FUNNY_DIALOGUES.task_completed[0]!.text,
      );
      setRegistering(false);
      resetRegistration();
      await loadPets();
    } catch (caught) {
      setRegistering(false);
      setError(
        caught instanceof Error
          ? caught.message
          : "Could not register this pet.",
      );
    }
  };

  const switchPet = async (petId: string) => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    const result = await supabase
      .from("profiles")
      .update({ active_pet_id: petId })
      .eq("id", user.id)
      .select("id")
      .single();
    if (result.error) return setError("Unable to switch pets.");
    setError(null);
    setNotice(
      (pets.find((p) => p.id === petId)?.name ?? "Your pet") +
        " is in charge now!",
    );
    setActivePetId(petId);
  };

  const archivePet = async (pet: PetProfile) => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const result = await supabase
      .from("pets")
      .update({ is_archived: !pet.isArchived })
      .eq("id", pet.id)
      .select("id")
      .single();
    if (result.error) return setError("Unable to update the archive.");
    setNotice(pet.name + (pet.isArchived ? " is back!" : " archived."));
    setError(null);
    await loadPets();
  };

  const deletePet = async (pet: PetProfile) => {
    if (!window.confirm(`Delete ${pet.name}? This cannot be undone.`)) return;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const removed = await supabase
      .from("pets")
      .delete()
      .eq("id", pet.id)
      .select("id")
      .single();
    if (removed.error) return setError("Could not delete this profile.");
    if (editingPetId === pet.id) resetRegistration();
    setError(null);
    setNotice("Profile deleted.");
    if (pet.photoUrl) {
      const cleanup = await supabase.storage
        .from("pet-photos")
        .remove([pet.photoUrl]);
      if (cleanup.error)
        setError("Profile deleted. The private photo could not be removed.");
    }
    await loadPets();
  };

  const editPet = (pet: PetProfile) => {
    resetRegistration();
    setNotice("");
    setEditingPetId(pet.id);
    window.scrollTo(0, 0);
    setSpecies(pet.species);
    setName(pet.name);
    setBreed(pet.customBreed ? "Custom" : pet.breed || "Custom");
    setCustomBreed(pet.customBreed ?? "");
    setBirthDate(pet.birthDate ?? "");
    setApproximateAge(pet.approximateAge ?? "");
    setSex(pet.sex);
    setWeight(displayWeight(pet));
    setWeightUnit(pet.weightUnit);
    setAdoptionDate(pet.adoptionDate ?? "");
    setAllergies(pet.allergies.join(", "));
    setConditions(pet.existingConditions.join(", "));
    setNeutering(pet.neuteringStatus);
    setVaccinations(
      pet.vaccinationHistory
        .map((item) =>
          typeof item === "object" && item && "name" in item
            ? String((item as { name?: unknown }).name ?? "")
            : "",
        )
        .filter(Boolean)
        .join(", "),
    );
    setNotes(pet.notes);
    setStep(0);
  };

  const feedback = error
    ? "Oops! Let's try again."
    : loading || registering
      ? FUNNY_DIALOGUES.loading[0]!.text
      : notice ||
        (step === 0 && !pets.length
          ? "First pet gets the best seat on the sofa."
          : "");
  const activePets = pets.filter((pet) => !pet.isArchived);
  const displayName = fullName.trim() || email.split("@")[0] || "Human";
  const steps = [
    "Species",
    "Name",
    "Breed",
    "Age",
    "Sex",
    "Weight",
    "Photo",
    "Health",
    "Complete",
  ];
  const messages = [
    "Who is the boss of your house?",
    "Tell us your little troublemaker's name.",
    "Which breed of chaos are we dealing with?",
    "How old is this professional napper?",
    "How should we introduce this tiny legend?",
    "What does the snack scale say?",
    "A face worth putting on the fridge.",
    "Health details and vaccination history",
    "Officially joining the chaos!",
  ];

  const canAdvance = () => {
    if (step === 1) return name.trim().length > 0;
    if (step === 2)
      return breed !== "" && (breed !== "Custom" || customBreed.trim() !== "");
    return true;
  };

  return (
    <main className="min-h-screen bg-petepet-cream px-4 py-6 sm:px-6 lg:px-10">
      <header className="mx-auto flex max-w-6xl items-center justify-between">
        <div className="flex items-center gap-2">
          <img
            src="/icons/app-icon-1024.png"
            alt="PetePet"
            className="h-10 w-10 rounded-xl border-2 border-petepet-ink"
          />
          <span className="font-display text-2xl font-bold text-petepet-primary">
            {APP_INFO.name}
          </span>
        </div>
        <InteractiveButton
          type="button"
          variant="secondary"
          size="md"
          onClick={handleLogout}
          disabled={signingOut}
        >
          <LogOut className="h-4 w-4" />
          {signingOut ? "Signing out..." : "Log Out"}
        </InteractiveButton>
      </header>
      <details className="mx-auto mt-4 max-w-6xl">
        <summary className="cursor-pointer break-words font-bold">Hello, {displayName} · Account</summary>
        <form className="mt-3 flex flex-wrap gap-3" onSubmit={async event=>{
          event.preventDefault();
          const form=event.currentTarget;
          const value=String(new FormData(form).get("displayName"));
          setSavingName(true);
          try{
            await saveDisplayName(getSupabaseBrowserClient(),value);
            setAccountMessage("Name saved.");
            router.refresh();
          }catch(e){setAccountMessage(e instanceof Error?e.message:"Could not update profile.")}
          finally{setSavingName(false)}
        }}>
          <input className="min-w-0 rounded-xl border-2 border-black p-2" required maxLength={80} aria-label="Display name" name="displayName" defaultValue={fullName}/>
          <button disabled={savingName} className="rounded-full bg-petepet-primary px-4 py-2 text-white">Save name</button>
          <a className="p-2 underline" href={AUTH_ROUTES.resetPassword}>Change password</a>
        </form>
        <p role="status">{accountMessage}</p>
      </details>
      {activePets.filter(p=>p.id===activePetId).map(p=><Care key={p.id} pet={p} household={activePets}/>)}
      {activePets.filter(p=>p.id===activePetId).map(p=><Mira key={p.id} species={p.species}/>)}

      <section className="mx-auto grid max-w-6xl grid-cols-1 gap-6 py-8 lg:grid-cols-[240px_minmax(0,1fr)]">
        <aside className="rounded-[28px] border-2 border-petepet-ink bg-white p-4 shadow-[0_6px_0_#202020]">
          <p className="mb-3 text-xs font-bold uppercase tracking-wider text-petepet-text-muted">
            Your pack
          </p>
          {loading ? (
            <p className="text-sm">Gathering the pack...</p>
          ) : (
            <div className="space-y-3">
              {activePets.map((pet) => (
                <button
                  key={pet.id}
                  type="button"
                  onClick={() => !pet.isArchived && void switchPet(pet.id)}
                  className={`w-full rounded-2xl border-2 p-3 text-left ${activePetId === pet.id ? "border-petepet-primary bg-petepet-mint" : "border-petepet-ink/20 bg-petepet-cream"}`}
                >
                  <span className="block font-fredoka-bold text-lg text-petepet-ink">
                    {pet.name}
                  </span>
                  <span className="text-xs text-petepet-text-muted">
                    {pet.species} · {pet.breed}
                  </span>
                </button>
              ))}
              <button
                type="button"
                onClick={resetRegistration}
                className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-petepet-primary py-3 text-sm font-bold text-petepet-primary"
              >
                <Plus className="h-4 w-4" />
                Add another pet
              </button>
            </div>
          )}
        </aside>

        <div className="rounded-[28px] border-2 border-petepet-ink bg-white p-5 shadow-[0_8px_0_#202020] sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex-1">
              <p className="text-xs font-bold uppercase tracking-wider text-petepet-primary">
                Step {step + 1} of 9
              </p>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-petepet-cream">
                <div
                  className="h-full rounded-full bg-petepet-primary motion-safe:transition-all"
                  style={{ width: `${((step + 1) / 9) * 100}%` }}
                />
              </div>
            </div>
            <span className="rounded-pill border-2 border-petepet-ink bg-petepet-butter px-3 py-1 text-xs font-bold">
              {steps[step]}
            </span>
          </div>

          <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-[minmax(0,1fr)_220px]">
            <div className="space-y-5">
              <h1 className="font-fredoka-bold text-3xl text-petepet-ink sm:text-4xl">
                {messages[step]}
              </h1>
              {error && (
                <p
                  role="alert"
                  className="rounded-xl border-2 border-petepet-status-error bg-petepet-peach/60 px-4 py-3 text-sm font-semibold"
                >
                  {error}
                </p>
              )}

              {step === 0 && (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {PET_SPECIES.map((item) => (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => {
                        if (species !== item.value) {
                          setSpecies(item.value);
                          setBreed("");
                          setCustomBreed("");
                        }
                        setNotice("");
                      }}
                      className={`rounded-2xl border-2 p-4 text-center ${species === item.value ? "border-petepet-primary bg-petepet-mint" : "border-petepet-ink/20"}`}
                    >
                      <span className="block text-3xl">{item.emoji}</span>
                      <span className="font-jakarta-bold text-sm">
                        {item.label}
                      </span>
                    </button>
                  ))}
                </div>
              )}
              {step === 1 && (
                <input
                  autoFocus
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="e.g. Momo"
                  className="w-full rounded-2xl border-2 border-petepet-ink px-4 py-4 text-lg"
                />
              )}
              {step === 2 && (
                <div className="space-y-3">
                  <select
                    value={breed}
                    onChange={(event) => setBreed(event.target.value)}
                    className="w-full rounded-2xl border-2 border-petepet-ink px-4 py-3"
                  >
                    <option value="">Choose a breed</option>
                    {COMMON_BREEDS[species].map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                    <option value="Custom">Enter custom breed</option>
                  </select>
                  {breed === "Custom" && (
                    <input
                      value={customBreed}
                      onChange={(event) => setCustomBreed(event.target.value)}
                      placeholder="Custom breed"
                      className="w-full rounded-2xl border-2 border-petepet-ink px-4 py-3"
                    />
                  )}
                </div>
              )}
              {step === 3 && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    type="date"
                    value={birthDate}
                    onChange={(event) => setBirthDate(event.target.value)}
                    className="rounded-2xl border-2 border-petepet-ink px-4 py-3"
                  />
                  <input
                    value={approximateAge}
                    onChange={(event) => setApproximateAge(event.target.value)}
                    placeholder="Or approximate age"
                    className="rounded-2xl border-2 border-petepet-ink px-4 py-3"
                  />
                </div>
              )}
              {step === 4 && (
                <div className="grid grid-cols-3 gap-3">
                  {(
                    [
                      ["male", "Male"],
                      ["female", "Female"],
                      ["unknown", "Unknown"],
                    ] as const
                  ).map(([value, label]) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setSex(value)}
                      className={`rounded-2xl border-2 py-4 font-bold ${sex === value ? "border-petepet-primary bg-petepet-mint" : "border-petepet-ink/20"}`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              )}
              {step === 5 && (
                <div className="flex gap-3">
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    value={weight}
                    onChange={(event) => setWeight(event.target.value)}
                    placeholder="Optional"
                    className="min-w-0 flex-1 rounded-2xl border-2 border-petepet-ink px-4 py-3"
                  />
                  <select
                    value={weightUnit}
                    onChange={(event) =>
                      setWeightUnit(event.target.value as WeightUnit)
                    }
                    className="rounded-2xl border-2 border-petepet-ink px-3"
                  >
                    <option value="kg">kg</option>
                    <option value="lb">lb</option>
                  </select>
                </div>
              )}
              {step === 6 && (
                <label className="flex cursor-pointer flex-col items-center rounded-2xl border-2 border-dashed border-petepet-primary bg-petepet-cream p-6 text-center">
                  <span className="text-4xl">📸</span>
                  <span className="mt-2 font-bold">Choose a photograph</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
                    onChange={(event: ChangeEvent<HTMLInputElement>) =>
                      setPhoto(event.target.files?.[0] ?? null)
                    }
                    className="mt-3 max-w-full text-xs"
                  />
                </label>
              )}
              {step === 7 && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    type="date"
                    value={adoptionDate}
                    onChange={(event) => setAdoptionDate(event.target.value)}
                    placeholder="Adoption date"
                    className="rounded-2xl border-2 border-petepet-ink px-4 py-3"
                  />
                  <select
                    value={neutering}
                    onChange={(event) =>
                      setNeutering(event.target.value as typeof neutering)
                    }
                    className="rounded-2xl border-2 border-petepet-ink px-4 py-3"
                  >
                    <option value="unknown">Neutering unknown</option>
                    <option value="neutered">Neutered</option>
                    <option value="not_neutered">Not neutered</option>
                  </select>
                  <input
                    value={allergies}
                    onChange={(event) => setAllergies(event.target.value)}
                    placeholder="Allergies (comma separated)"
                    className="rounded-2xl border-2 border-petepet-ink px-4 py-3"
                  />
                  <input
                    value={conditions}
                    onChange={(event) => setConditions(event.target.value)}
                    placeholder="Existing conditions"
                    className="rounded-2xl border-2 border-petepet-ink px-4 py-3"
                  />
                  <input
                    value={vaccinations}
                    onChange={(event) => setVaccinations(event.target.value)}
                    placeholder="Vaccination history"
                    className="rounded-2xl border-2 border-petepet-ink px-4 py-3 sm:col-span-2"
                  />
                  <textarea
                    value={notes}
                    onChange={(event) => setNotes(event.target.value)}
                    placeholder="Optional veterinary notes"
                    className="min-h-20 rounded-2xl border-2 border-petepet-ink px-4 py-3 sm:col-span-2"
                  />
                </div>
              )}
              {step === 8 && (
                <div className="rounded-2xl border-2 border-petepet-ink bg-petepet-mint p-5">
                  <p className="font-fredoka-bold text-2xl">
                    {name || "New pet"} is ready!
                  </p>
                  <p className="mt-2 text-sm text-petepet-text-muted">
                    {species} · {breed === "Custom" ? customBreed : breed} ·{" "}
                    {sex} ·{" "}
                    {weight ? `${weight} ${weightUnit}` : "Weight optional"}
                  </p>
                </div>
              )}
            </div>

            <div className="flex flex-col items-center">
              <PetSpeechBubble
                text={
                  feedback ||
                  (step === 7
                    ? "Optional. Use your veterinary records."
                    : "Step " + (step + 1) + " of 9")
                }
              />
              <img
                src={
                  error
                    ? "/images/shocked-cat.webp"
                    : loading || registering
                      ? "/icons/app-icon-1024.png"
                      : notice
                        ? "/images/laughing-dog.webp"
                        : step === 0
                          ? "/images/pet-family.jpg"
                          : step % 2
                            ? "/images/dog-sunglasses.webp"
                            : "/images/doge-welcome.jpg"
                }
                alt="Funny pet reaction"
                className="mt-4 h-44 w-44 rounded-[44%] border-4 border-white object-cover ring-2 ring-petepet-ink"
              />
            </div>
          </div>

          <div className="mt-8 flex items-center justify-between">
            <button
              type="button"
              onClick={() =>
                step === 0
                  ? resetRegistration()
                  : setStep((current) => current - 1)
              }
              className="flex items-center gap-2 rounded-2xl border-2 border-petepet-ink bg-white px-4 py-3 font-bold"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>
            {step < 8 ? (
              <InteractiveButton
                type="button"
                variant="primary"
                size="md"
                disabled={!canAdvance()}
                onClick={() => {
                  setError(null);
                  setNotice("");
                  setStep((current) => current + 1);
                }}
              >
                Next
                <ArrowRight className="h-4 w-4" />
              </InteractiveButton>
            ) : (
              <InteractiveButton
                type="button"
                variant="primary"
                size="md"
                disabled={registering}
                onClick={() => void completeRegistration()}
              >
                {registering
                  ? "Joining the chaos..."
                  : editingPetId
                    ? "Save changes"
                    : "Complete registration"}
              </InteractiveButton>
            )}
          </div>
        </div>
      </section>

      {pets.length > 0 && (
        <section className="mx-auto max-w-6xl pb-10">
          <h2 className="mb-4 font-fredoka-bold text-2xl">The whole pack</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {pets.map((pet) => (
              <article
                key={pet.id}
                className="rounded-[24px] border-2 border-petepet-ink bg-white p-4 shadow-[0_5px_0_#202020]"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-fredoka-bold text-xl">{pet.name}</p>
                    <p className="text-sm text-petepet-text-muted">
                      {pet.species} · {pet.customBreed || pet.breed}
                    </p>
                  </div>
                  {pet.isArchived && (
                    <span className="rounded-full bg-petepet-butter px-2 py-1 text-xs font-bold">
                      Archived
                    </span>
                  )}
                </div>
                <Identity pet={pet} photo={photoUrls[pet.id]}/>
                {photoUrls[pet.id] && (
                  <img
                    src={photoUrls[pet.id]}
                    alt={pet.name}
                    className="mt-3 h-36 w-full rounded-2xl object-cover"
                  />
                )}
                <p className="mt-3 text-xs">
                  {pet.weightKg !== null
                    ? `${displayWeight(pet)} ${pet.weightUnit}`
                    : "Weight not set"}{" "}
                  · {pet.sex}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => !pet.isArchived && void switchPet(pet.id)}
                    className="rounded-xl border-2 border-petepet-primary px-3 py-2 text-xs font-bold"
                  >
                    {pet.isArchived
                      ? "Archived"
                      : activePetId === pet.id
                        ? "Active"
                        : "Switch"}
                  </button>
                  <button
                    type="button"
                    onClick={() => editPet(pet)}
                    className="rounded-xl border-2 border-petepet-ink px-3 py-2 text-xs font-bold"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => void archivePet(pet)}
                    className="rounded-xl border-2 border-petepet-ink px-3 py-2"
                  >
                    <span className="sr-only">
                      {pet.isArchived ? "Restore" : "Archive"}
                    </span>
                    <Archive className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void deletePet(pet)}
                    className="rounded-xl border-2 border-petepet-status-error px-3 py-2"
                  >
                    <span className="sr-only">Delete</span>
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
