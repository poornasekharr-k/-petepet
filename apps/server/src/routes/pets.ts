import { Router, type Response } from "express";
import { createClient } from "@supabase/supabase-js";
import {
  normalizeWeightToKg,
  validatePetInput,
  mapPet,
  petValues,
} from "@petepet/shared";
import type { ApiErrorResponse, PetInput, PetProfile } from "@petepet/types";
import type { ServerEnv } from "../config/env";
import {
  createRequireAuth,
  type AuthenticatedRequest,
} from "../middleware/auth";

export function createPetsRouter(env: ServerEnv): Router {
  const router = Router();
  const requireAuth = createRequireAuth(env);
  router.use(requireAuth);

  router.get(
    "/",
    async (
      req: AuthenticatedRequest,
      res: Response<PetProfile[] | ApiErrorResponse>,
    ) => {
      if (!env.supabaseUrl || !env.supabasePublishableKey || !req.authUser)
        return res
          .status(401)
          .json({
            error: {
              code: "UNAUTHORIZED",
              message: "Authentication required.",
            },
            timestamp: new Date().toISOString(),
          });
      const supabase = createClient(
        env.supabaseUrl,
        env.supabasePublishableKey,
        {
          global: {
            headers: { Authorization: `Bearer ${req.authUser.accessToken}` },
          },
          auth: { persistSession: false, autoRefreshToken: false },
        },
      );
      const { data, error } = await supabase
        .from("pets")
        .select("*")
        .eq("owner_id", req.authUser.id)
        .order("created_at", { ascending: false });
      if (error)
        return res
          .status(500)
          .json({
            error: { code: "PETS_FETCH_FAILED", message: error.message },
            timestamp: new Date().toISOString(),
          });
      res
        .status(200)
        .json(
          (data ?? []).map((row) => mapPet(row as Record<string, unknown>)),
        );
    },
  );

  router.post(
    "/",
    async (
      req: AuthenticatedRequest,
      res: Response<{ pet: PetProfile } | ApiErrorResponse>,
    ) => {
      if (!env.supabaseUrl || !env.supabasePublishableKey || !req.authUser)
        return res
          .status(401)
          .json({
            error: {
              code: "UNAUTHORIZED",
              message: "Authentication required.",
            },
            timestamp: new Date().toISOString(),
          });
      const input = req.body as PetInput;
      const validation = validatePetInput(input);
      if (!validation.valid || input.photoUrl)
        return res
          .status(400)
          .json({
            error: {
              code: "VALIDATION_FAILED",
              message: JSON.stringify(validation.errors),
            },
            timestamp: new Date().toISOString(),
          });
      const supabase = createClient(
        env.supabaseUrl,
        env.supabasePublishableKey,
        {
          global: {
            headers: { Authorization: `Bearer ${req.authUser.accessToken}` },
          },
          auth: { persistSession: false, autoRefreshToken: false },
        },
      );
      const { data, error } = await supabase
        .from("pets")
        .insert(petValues(req.authUser.id, input))
        .select("*")
        .single();
      if (error)
        return res
          .status(500)
          .json({
            error: { code: "PET_CREATE_FAILED", message: error.message },
            timestamp: new Date().toISOString(),
          });
      res.status(201).json({ pet: mapPet(data as Record<string, unknown>) });
    },
  );

  router.patch(
    "/:id",
    async (
      req: AuthenticatedRequest,
      res: Response<{ pet: PetProfile } | ApiErrorResponse>,
    ) => {
      if (!env.supabaseUrl || !env.supabasePublishableKey || !req.authUser)
        return res
          .status(401)
          .json({
            error: {
              code: "UNAUTHORIZED",
              message: "Authentication required.",
            },
            timestamp: new Date().toISOString(),
          });
      const input = req.body as Partial<PetInput> & { isArchived?: boolean };
      const validation = validatePetInput({
        name: "Pet",
        breed: "Unknown",
        species: "other",
        sex: "unknown",
        weightUnit: "kg",
        neuteringStatus: "unknown",
        ...input,
      });
      if (
        !input ||
        !validation.valid ||
        (input.photoUrl &&
          input.photoUrl !== req.authUser.id + "/" + req.params.id)
      ) {
        return res
          .status(400)
          .json({
            error: { code: "VALIDATION_FAILED", message: "Check pet details." },
            timestamp: new Date().toISOString(),
          });
      }
      const supabase = createClient(
        env.supabaseUrl,
        env.supabasePublishableKey,
        {
          global: {
            headers: { Authorization: `Bearer ${req.authUser.accessToken}` },
          },
          auth: { persistSession: false, autoRefreshToken: false },
        },
      );
      const values: Record<string, unknown> = {};
      if (input.species !== undefined) values.species = input.species;
      if (input.weightUnit !== undefined) values.weight_unit = input.weightUnit;
      if (input.name !== undefined) values.name = input.name.trim();
      if (input.breed !== undefined) values.breed = input.breed.trim();
      if (input.customBreed !== undefined)
        values.custom_breed = input.customBreed?.trim() || null;
      if (input.birthDate !== undefined)
        values.birth_date = input.birthDate || null;
      if (input.approximateAge !== undefined)
        values.approximate_age = input.approximateAge?.trim() || null;
      if (input.sex !== undefined) values.sex = input.sex;
      if (input.weightKg !== undefined)
        values.weight_kg = normalizeWeightToKg(
          input.weightKg,
          input.weightUnit ?? "kg",
        );
      if (input.photoUrl !== undefined)
        values.photo_url = input.photoUrl || null;
      if (input.adoptionDate !== undefined)
        values.adoption_date = input.adoptionDate || null;
      if (input.allergies !== undefined) values.allergies = input.allergies;
      if (input.existingConditions !== undefined)
        values.existing_conditions = input.existingConditions;
      if (input.neuteringStatus !== undefined)
        values.neutering_status = input.neuteringStatus;
      if (input.vaccinationHistory !== undefined)
        values.vaccination_history = input.vaccinationHistory;
      if (input.notes !== undefined) values.notes = input.notes.trim();
      if (typeof input.isArchived === "boolean")
        values.is_archived = input.isArchived;
      const { data, error } = await supabase
        .from("pets")
        .update(values)
        .eq("id", req.params.id)
        .eq("owner_id", req.authUser.id)
        .select("*")
        .single();
      if (error)
        return res
          .status(404)
          .json({
            error: { code: "PET_UPDATE_FAILED", message: error.message },
            timestamp: new Date().toISOString(),
          });
      res.status(200).json({ pet: mapPet(data as Record<string, unknown>) });
    },
  );

  router.delete(
    "/:id",
    async (
      req: AuthenticatedRequest,
      res: Response<ApiErrorResponse | { deleted: true }>,
    ) => {
      if (!env.supabaseUrl || !env.supabasePublishableKey || !req.authUser)
        return res
          .status(401)
          .json({
            error: {
              code: "UNAUTHORIZED",
              message: "Authentication required.",
            },
            timestamp: new Date().toISOString(),
          });
      const supabase = createClient(
        env.supabaseUrl,
        env.supabasePublishableKey,
        {
          global: {
            headers: { Authorization: `Bearer ${req.authUser.accessToken}` },
          },
          auth: { persistSession: false, autoRefreshToken: false },
        },
      );
      const { data, error } = await supabase
        .from("pets")
        .delete()
        .eq("id", req.params.id)
        .eq("owner_id", req.authUser.id)
        .select("id,photo_url")
        .single();
      if (error)
        return res
          .status(404)
          .json({
            error: { code: "PET_DELETE_FAILED", message: error.message },
            timestamp: new Date().toISOString(),
          });
      if (data.photo_url) {
        const cleanup = await supabase.storage
          .from("pet-photos")
          .remove([data.photo_url]);
        if (cleanup.error)
          return res
            .status(500)
            .json({
              error: {
                code: "PHOTO_DELETE_FAILED",
                message: "Pet deleted. Photo cleanup failed.",
              },
              timestamp: new Date().toISOString(),
            });
      }
      res.status(200).json({ deleted: true });
    },
  );

  return router;
}
