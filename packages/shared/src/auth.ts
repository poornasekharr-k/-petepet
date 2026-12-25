import type { AuthValidationResult } from "@petepet/types";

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
