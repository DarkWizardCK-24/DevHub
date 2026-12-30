/** Mirrors backend `app/core/schemas.py`. */

export interface Page<T> {
  items: T[];
  total: number;
  limit: number;
  offset: number;
}

export interface ProjectRef {
  id: string;
  name: string;
  color: string;
}
