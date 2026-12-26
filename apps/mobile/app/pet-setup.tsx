import { Care } from "@/Care";
import { useRef, useEffect, useState } from "react";
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import {
  AUTH_ROUTES,
  saveDisplayName,
  COMMON_BREEDS,
  PET_SPECIES,
  mapPet,
  petValues,
  displayWeight,
  FUNNY_DIALOGUES,
  validatePetInput,
} from "@petepet/shared";
import type { PetProfile, PetSpecies, WeightUnit } from "@petepet/types";
import { useAuth } from "@/context/AuthContext";
import { getMobileSupabaseClient } from "@/lib/supabase";

export default function MobilePetSetupScreen() {
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [photoType, setPhotoType] = useState("image/jpeg");
  const router = useRouter();
  const { user, profile, loading, signOut, refreshProfile } = useAuth();
  const [accountName,setAccountName]=useState<string|null>(null);
  const [savingName,setSavingName]=useState(false);
  const [pets, setPets] = useState<PetProfile[]>([]);
  const [activePetId, setActivePetId] = useState<string | null>(null);
  const [registering, setRegistering] = useState(false);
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
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [adoptionDate, setAdoptionDate] = useState("");
  const [allergies, setAllergies] = useState("");
  const [conditions, setConditions] = useState("");
  const [neutering, setNeutering] = useState<
    "neutered" | "not_neutered" | "unknown"
  >("unknown");
  const [vaccinations, setVaccinations] = useState("");
  const [notes, setNotes] = useState("");
  const [editingPetId, setEditingPetId] = useState<string | null>(null);

  const [notice, setNotice] = useState("");
  const [photoUrls, setPhotoUrls] = useState<Record<string, string>>({});
  const [fetching, setFetching] = useState(true);
  const loadPets = async () => {
    const supabase = getMobileSupabaseClient();
    if (!supabase || !user) return;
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
    setFetching(false);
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
    if (!loading && !user) router.replace(AUTH_ROUTES.login);
  }, [loading, router, user]);

  useEffect(() => {
    if (user) void loadPets();
  }, [user]);

  const reset = () => {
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
    setPhotoUri(null);
    setAdoptionDate("");
    setAllergies("");
    setConditions("");
    setNeutering("unknown");
    setVaccinations("");
    setNotes("");
    setError(null);
  };

  const choosePhoto = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        "Photo permission",
        "Allow photo access to add your pet's picture.",
      );
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      quality: 0.8,
    });
    if (!result.canceled) {
      setPhotoUri(result.assets[0].uri);
      setPhotoType(result.assets[0].mimeType || "image/jpeg");
    }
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
    const supabase = getMobileSupabaseClient();
    if (!supabase || !user) return;
    setRegistering(true);
    try {
      const photo = photoUri
        ? await (await fetch(photoUri)).arrayBuffer()
        : null;
      const contentType = photoType;
      if (
        photo &&
        (photo.byteLength > 5242880 ||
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
          reset();
          await loadPets();
          setError("Pet saved. Unable to switch active pets.");
          return;
        }
      }
      setNotice(
        name.trim() + " saved! " + FUNNY_DIALOGUES.task_completed[0]!.text,
      );
      setRegistering(false);
      reset();
      await loadPets();
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Could not register this pet.",
      );
    } finally {
      setRegistering(false);
    }
  };

  const switchPet = async (petId: string) => {
    const supabase = getMobileSupabaseClient();
    if (!supabase || !user) return;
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
    const supabase = getMobileSupabaseClient();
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

  const editPet = (pet: PetProfile) => {
    reset();
    setNotice("");
    setEditingPetId(pet.id);
    scroll.current?.scrollTo({ y: 0, animated: false });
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

  const deletePet = (pet: PetProfile) => {
    Alert.alert("Delete pet?", `${pet.name} will be removed permanently.`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          const supabase = getMobileSupabaseClient();
          if (!supabase) return;
          const removed = await supabase
            .from("pets")
            .delete()
            .eq("id", pet.id)
            .select("id")
            .single();
          if (removed.error) return setError("Could not delete this profile.");
          if (editingPetId === pet.id) reset();
          setError(null);
          setNotice("Profile deleted.");
          if (pet.photoUrl) {
            const cleanup = await supabase.storage
              .from("pet-photos")
              .remove([pet.photoUrl]);
            if (cleanup.error)
              setError(
                "Profile deleted. The private photo could not be removed.",
              );
          }
          await loadPets();
        },
      },
    ]);
  };

  if (loading || !user)
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-petepet-cream">
        <Text className="font-fredoka-bold text-xl text-petepet-primary">
          Checking the pack...
        </Text>
      </SafeAreaView>
    );

  const messages = [
    "Who is the boss of your house?",
    "Tell us your troublemaker's name.",
    "Which breed of chaos?",
    "How old is this professional napper?",
    "Male, female or keeping it mysterious?",
    "What does the snack scale say?",
    "A face worth the fridge.",
    "Keep the health details clear.",
    "Officially joining the chaos!",
  ];
  const feedback = error
    ? "Oops! Let's try again."
    : fetching || registering
      ? FUNNY_DIALOGUES.loading[0]!.text
      : notice ||
        (step === 0 && !pets.length
          ? "First pet gets the best seat on the sofa."
          : "");

  const canAdvance =
    step === 2
      ? !!(breed === "Custom" ? customBreed : breed).trim()
      : step !== 1 || name.trim().length > 0;

  return (
    <SafeAreaView className="flex-1 bg-petepet-cream">
      <ScrollView ref={scroll} contentContainerClassName="px-5 pb-10">
        <View className="flex-row items-center justify-between pt-2">
          <Text className="font-fredoka-bold text-2xl text-petepet-primary">
            PetePet
          </Text>
          <Pressable
            onPress={async () => {
              await signOut();
              router.replace(AUTH_ROUTES.login);
            }}
            className="rounded-full border-2 border-petepet-ink bg-white px-4 py-2"
          >
            <Text className="font-jakarta-bold text-xs">Log Out</Text>
          </Pressable>
        </View>

        <Pressable className="py-3" onPress={()=>setAccountName(accountName===null?profile?.fullName??"":null)}>
          <Text className="font-jakarta-bold">Hello, {profile?.fullName || "human"} · Account</Text>
        </Pressable>
        {accountName!==null&&<View className="gap-3">
          <TextInput accessibilityLabel="Display name" maxLength={80} className="rounded-xl border-2 bg-white p-3" value={accountName} onChangeText={setAccountName}/>
          <Pressable disabled={savingName} className="rounded-full bg-petepet-primary p-3" onPress={async()=>{
            setSavingName(true);
            try{
              await saveDisplayName(getMobileSupabaseClient(),accountName);
              await refreshProfile();
              setAccountName(null);
            }catch(e){Alert.alert("Profile",e instanceof Error?e.message:"Could not update profile.")}
            finally{setSavingName(false)}
          }}><Text className="text-center text-white">{savingName?"Saving…":"Save name"}</Text></Pressable>
          <Pressable className="p-2" onPress={()=>router.push(AUTH_ROUTES.resetPassword)}><Text>Change password</Text></Pressable>
        </View>}
        <View className="mt-5 rounded-[28px] border-2 border-petepet-ink bg-white p-5">
          <Text className="text-xs font-bold uppercase text-petepet-primary">
            Step {step + 1} of 9
          </Text>
          <Text className="mt-2 font-fredoka-bold text-2xl text-petepet-ink">
            {messages[step]}
          </Text>
          {!!feedback && (
            <View className="mt-3 flex-row items-center gap-3">
              <Image
                className="h-16 w-16 rounded-full border-2 border-white"
                source={
                  error
                    ? require("../../../assets/animals/errors/shocked-cat.webp")
                    : fetching || registering
                      ? require("../../../assets/animals/loading/cat-laptop.webp")
                      : notice
                        ? require("../../../assets/animals/celebrations/laughing-dog.webp")
                        : require("../../../assets/animals/pet-family.jpg")
                }
              />
              <Text
                accessibilityLiveRegion="polite"
                className="flex-1 rounded-2xl border-2 border-petepet-ink bg-petepet-butter p-3"
              >
                {feedback}
              </Text>
            </View>
          )}
          {error && (
            <Text className="mt-3 rounded-xl border-2 border-petepet-status-error bg-petepet-peach/60 p-3 text-sm">
              {error}
            </Text>
          )}

          {pets.filter(p=>!p.isArchived && p.id===activePetId).map(p=><Care key={p.id} pet={p} household={pets}/>)}
          {step === 0 && (
            <View className="mt-4 flex-row flex-wrap gap-2">
              {PET_SPECIES.map((item) => (
                <Pressable
                  key={item.value}
                  onPress={() => {
                    if (species !== item.value) {
                      setSpecies(item.value);
                      setBreed("");
                      setCustomBreed("");
                    }
                    setNotice("");
                  }}
                  className={`w-[31%] rounded-2xl border-2 p-3 ${species === item.value ? "border-petepet-primary bg-petepet-mint" : "border-petepet-ink/20"}`}
                >
                  <Text className="text-center text-2xl">{item.emoji}</Text>
                  <Text className="mt-1 text-center font-jakarta-bold text-xs">
                    {item.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          )}
          {step === 1 && (
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Troublemaker's name"
              className="mt-4 rounded-2xl border-2 border-petepet-ink px-4 py-3 text-base"
            />
          )}
          {step === 2 && (
            <View className="mt-4 gap-2">
              {COMMON_BREEDS[species].map((item) => (
                <Pressable
                  key={item}
                  onPress={() => setBreed(item)}
                  className={`rounded-xl border-2 px-4 py-3 ${breed === item ? "border-petepet-primary bg-petepet-mint" : "border-petepet-ink/20"}`}
                >
                  <Text className="font-jakarta-bold text-sm">{item}</Text>
                </Pressable>
              ))}
              <Pressable
                onPress={() => setBreed("Custom")}
                className={`rounded-xl border-2 px-4 py-3 ${breed === "Custom" ? "border-petepet-primary bg-petepet-mint" : "border-petepet-ink/20"}`}
              >
                <Text className="font-jakarta-bold text-sm">Custom breed</Text>
              </Pressable>
              {breed === "Custom" && (
                <TextInput
                  value={customBreed}
                  onChangeText={setCustomBreed}
                  placeholder="Enter custom breed"
                  className="rounded-2xl border-2 border-petepet-ink px-4 py-3"
                />
              )}
            </View>
          )}
          {step === 3 && (
            <View className="mt-4 gap-3">
              <TextInput
                value={birthDate}
                onChangeText={setBirthDate}
                placeholder="Birthday YYYY-MM-DD"
                className="rounded-2xl border-2 border-petepet-ink px-4 py-3"
              />
              <TextInput
                value={approximateAge}
                onChangeText={setApproximateAge}
                placeholder="Or approximate age"
                className="rounded-2xl border-2 border-petepet-ink px-4 py-3"
              />
            </View>
          )}
          {step === 4 && (
            <View className="mt-4 flex-row gap-2">
              {(["male", "female", "unknown"] as const).map((item) => (
                <Pressable
                  key={item}
                  onPress={() => setSex(item)}
                  className={`flex-1 rounded-2xl border-2 py-3 ${sex === item ? "border-petepet-primary bg-petepet-mint" : "border-petepet-ink/20"}`}
                >
                  <Text className="text-center font-jakarta-bold">{item}</Text>
                </Pressable>
              ))}
            </View>
          )}
          {step === 5 && (
            <View className="mt-4 flex-row gap-2">
              <TextInput
                keyboardType="decimal-pad"
                value={weight}
                onChangeText={setWeight}
                placeholder="Optional weight"
                className="flex-1 rounded-2xl border-2 border-petepet-ink px-4 py-3"
              />
              <Pressable
                onPress={() => setWeightUnit(weightUnit === "kg" ? "lb" : "kg")}
                className="rounded-2xl border-2 border-petepet-ink px-4 py-3"
              >
                <Text className="font-jakarta-bold">{weightUnit}</Text>
              </Pressable>
            </View>
          )}
          {step === 6 && (
            <Pressable
              onPress={() => void choosePhoto()}
              className="mt-4 items-center rounded-2xl border-2 border-dashed border-petepet-primary p-5"
            >
              {photoUri ? (
                <Image
                  source={{ uri: photoUri }}
                  className="h-44 w-44 rounded-3xl"
                />
              ) : (
                <Text className="font-jakarta-bold">Choose photograph</Text>
              )}
            </Pressable>
          )}
          {step === 7 && (
            <View className="mt-4 gap-3">
              <TextInput
                value={adoptionDate}
                onChangeText={setAdoptionDate}
                placeholder="Adoption date YYYY-MM-DD"
                className="rounded-2xl border-2 border-petepet-ink px-4 py-3"
              />
              <View className="flex-row gap-2">
                {(["neutered", "not_neutered", "unknown"] as const).map(
                  (item) => (
                    <Pressable
                      key={item}
                      onPress={() => setNeutering(item)}
                      className={`flex-1 rounded-xl border-2 px-2 py-3 ${neutering === item ? "border-petepet-primary bg-petepet-mint" : "border-petepet-ink/20"}`}
                    >
                      <Text className="text-center text-xs">
                        {item.replace("_", " ")}
                      </Text>
                    </Pressable>
                  ),
                )}
              </View>
              <TextInput
                value={allergies}
                onChangeText={setAllergies}
                placeholder="Allergies, comma separated"
                className="rounded-2xl border-2 border-petepet-ink px-4 py-3"
              />
              <TextInput
                value={conditions}
                onChangeText={setConditions}
                placeholder="Existing conditions"
                className="rounded-2xl border-2 border-petepet-ink px-4 py-3"
              />
              <TextInput
                value={vaccinations}
                onChangeText={setVaccinations}
                placeholder="Vaccination history"
                className="rounded-2xl border-2 border-petepet-ink px-4 py-3"
              />
              <TextInput
                value={notes}
                onChangeText={setNotes}
                placeholder="Optional notes"
                multiline
                className="min-h-20 rounded-2xl border-2 border-petepet-ink px-4 py-3"
              />
            </View>
          )}
          {step === 8 && (
            <View className="mt-4 rounded-2xl border-2 border-petepet-ink bg-petepet-mint p-4">
              <Text className="font-fredoka-bold text-xl">
                {name || "New pet"} is ready!
              </Text>
              <Text className="mt-1 text-sm">
                {species} · {breed || "Custom breed"}
              </Text>
            </View>
          )}

          <View className="mt-6 flex-row justify-between">
            <Pressable
              onPress={() =>
                step === 0 ? reset() : setStep((current) => current - 1)
              }
              className="rounded-2xl border-2 border-petepet-ink bg-white px-5 py-3"
            >
              <Text className="font-jakarta-bold">Back</Text>
            </Pressable>
            {step < 8 ? (
              <Pressable
                disabled={!canAdvance}
                onPress={() => {
                  setError(null);
                  setNotice("");
                  setStep((current) => current + 1);
                }}
                className="rounded-2xl border-2 border-petepet-ink bg-petepet-primary px-5 py-3"
              >
                <Text className="font-jakarta-bold text-white">Next</Text>
              </Pressable>
            ) : (
              <Pressable
                disabled={registering}
                onPress={() => void completeRegistration()}
                className="rounded-2xl border-2 border-petepet-ink bg-petepet-primary px-5 py-3"
              >
                <Text className="font-jakarta-bold text-white">
                  {registering
                    ? "Joining..."
                    : editingPetId
                      ? "Save changes"
                      : "Complete"}
                </Text>
              </Pressable>
            )}
          </View>
        </View>

        <Text className="mt-8 font-fredoka-bold text-2xl text-petepet-ink">
          The whole pack
        </Text>
        <View className="mt-3 gap-3">
          {pets.map((pet) => (
            <View
              key={pet.id}
              className="rounded-2xl border-2 border-petepet-ink bg-white p-4"
            >
              <Text className="font-fredoka-bold text-xl">{pet.name}</Text>
              {photoUrls[pet.id] && (
                <Image
                  source={{ uri: photoUrls[pet.id] }}
                  className="my-3 h-48 w-full rounded-2xl"
                />
              )}
              <Text className="text-sm text-petepet-text-muted">
                {pet.species} · {pet.customBreed || pet.breed}
              </Text>
              <View className="mt-3 flex-row flex-wrap gap-2">
                <Pressable
                  onPress={() => !pet.isArchived && void switchPet(pet.id)}
                  className="rounded-xl border-2 border-petepet-primary px-3 py-2"
                >
                  <Text className="text-xs font-bold">
                    {pet.isArchived
                      ? "Archived"
                      : activePetId === pet.id
                        ? "Active"
                        : "Switch"}
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => editPet(pet)}
                  className="rounded-xl border-2 border-petepet-ink px-3 py-2"
                >
                  <Text className="text-xs font-bold">Edit</Text>
                </Pressable>
                <Pressable
                  onPress={() => void archivePet(pet)}
                  className="rounded-xl border-2 border-petepet-ink px-3 py-2"
                >
                  <Text className="text-xs">
                    {pet.isArchived ? "Restore" : "Archive"}
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => deletePet(pet)}
                  className="rounded-xl border-2 border-petepet-status-error px-3 py-2"
                >
                  <Text className="text-xs">Delete</Text>
                </Pressable>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
