/** Mirrors backend `app/modules/credentials/schemas.py`. Never contains the secret itself; see RevealedSecret. */
import type { ProjectRef } from "./common";

export type CredentialType = "api_key" | "env_variable" | "test_account" | "service" | "database" | "login" | "other";

export type Environment = "development" | "staging" | "production" | "other";

export interface Credential {
  id: string;
  project_id: string | null;
  project: ProjectRef | null;
  name: string;
  type: CredentialType;
  environment: Environment;
  identifier: string | null;
  account_role: string | null;
  url: string | null;
  has_notes: boolean;
  last_revealed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface RevealedSecret {
  secret: string;
  notes: string | null;
}
