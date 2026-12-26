import type { AuthValidationResult } from "@petepet/types";
import type { SupabaseClient } from "@supabase/supabase-js";

export async function googleProviderIssue({url,publishableKey}:{url:string;publishableKey:string}) {
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),8000);
  try{
    const response=await fetch(url.replace(/\/$/,"")+"/auth/v1/settings",{
      headers:{apikey:publishableKey},signal:controller.signal
    });
    if(!response.ok) throw Error();
    const settings=await response.json();
    return settings.external?.google===true ? null : "Google sign-in is unavailable. Please use email and password.";
  }catch{
    return "Could not check Google sign-in. Check your connection and try again.";
  }finally{
    clearTimeout(timer);
  }
}

export async function saveDisplayName(client:SupabaseClient|null, value:string){
  const name=value.trim();
  if(!name || name.length>80) throw Error("Enter a name of 1 to 80 characters.");
  const account=await client?.auth.getUser();
  if(!client || !account?.data.user)throw Error("Sign in again before changing your name.");
  const result=await client.from("profiles").update({full_name:name})
    .eq("id",account.data.user.id).select("full_name").single();
  if(result.error || result.data?.full_name!==name)throw Error("Could not confirm the profile change. Check your connection.");
  return name;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const AUTH_ROUTES = {
  login: "/login",
  signup: "/signup",
  forgotPassword: "/forgot-password",
  resetPassword: "/reset-password",
  petSetup: "/pet-setup",
} as const;

export function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(email.trim());
}

export function validateLoginInput(email: string, password: string): AuthValidationResult {
  const errors: AuthValidationResult["errors"] = {};

  if (!email.trim()) {
    errors.email = "Please enter your email address.";
  } else if (!isValidEmail(email)) {
    errors.email = "Please enter a valid email address.";
  }

  if (!password) {
    errors.password = "Please enter your password.";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateSignupInput(input: {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
}): AuthValidationResult {
  const errors: AuthValidationResult["errors"] = {};

  if (!input.fullName.trim() || input.fullName.trim().length < 2) {
    errors.fullName = "Please enter your full name (at least 2 characters).";
  }

  if (!input.email.trim()) {
    errors.email = "Please enter your email address.";
  } else if (!isValidEmail(input.email)) {
    errors.email = "Please enter a valid email address.";
  }

  if (!input.password) {
    errors.password = "Please create a password.";
  } else if (input.password.length < 8) {
    errors.password = "Password must be at least 8 characters long.";
  }

  if (!input.confirmPassword) {
    errors.confirmPassword = "Please confirm your password.";
  } else if (input.password !== input.confirmPassword) {
    errors.confirmPassword = "Passwords do not match.";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validatePasswordResetInput(
  password: string,
  confirmPassword: string
): AuthValidationResult {
  const errors: AuthValidationResult["errors"] = {};

  if (!password) {
    errors.password = "Please enter a new password.";
  } else if (password.length < 8) {
    errors.password = "Password must be at least 8 characters long.";
  }

  if (!confirmPassword) {
    errors.confirmPassword = "Please confirm your new password.";
  } else if (password !== confirmPassword) {
    errors.confirmPassword = "Passwords do not match.";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
