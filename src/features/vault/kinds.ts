import type { CredentialType } from "@/lib/types";

export type VaultKind = "accounts" | "env";

interface KindCopy {
  add: string;
  editTitle: string;
  searchPlaceholder: string;
  types: CredentialType[];
  defaultType: CredentialType;
  nameHeading: string;
  nameLabel: string;
  namePlaceholder: string;
  identifierLabel: string;
  identifierHint: string;
  identifierPlaceholder: string;
  secretLabel: string;
  notesLabel: string;
  notesHint: string;
  empty: string;
  emptyHint: string;
}

/** The vault is two lists over one table: logins for people/accounts, and env secrets. */
export const KIND: Record<VaultKind, KindCopy> = {
  accounts: {
    add: "Add account",
    editTitle: "Edit account",
    searchPlaceholder: "Search name, role, email",
    types: ["login", "test_account", "other"],
    defaultType: "login",
    nameHeading: "Account",
    nameLabel: "Account name",
    namePlaceholder: "e.g. Priya Sharma (QA)",
    identifierLabel: "Email or username",
    identifierHint: "Not secret. Shown in clear so you can copy it.",
    identifierPlaceholder: "priya@example.com",
    secretLabel: "Password",
    notesLabel: "Other details",
    notesHint: "Also encrypted: security answers, 2FA backup codes, anything else.",
    empty: "No accounts stored yet",
    emptyHint: "Store admin, tester and service logins for this project.",
  },
  env: {
    add: "Add secret",
    editTitle: "Edit secret",
    searchPlaceholder: "Search name or variable",
    types: ["env_variable", "api_key", "database", "service", "other"],
    defaultType: "env_variable",
    nameHeading: "Name",
    nameLabel: "Name",
    namePlaceholder: "e.g. Stripe secret key",
    identifierLabel: "Variable name",
    identifierHint: "Not secret: the env var name, e.g. STRIPE_SECRET_KEY.",
    identifierPlaceholder: "STRIPE_SECRET_KEY",
    secretLabel: "Value",
    notesLabel: "Notes",
    notesHint: "Also encrypted. Where it's used, rotation notes…",
    empty: "No secrets stored yet",
    emptyHint: "Keep API keys, tokens and connection strings out of chat and sticky notes.",
  },
};
