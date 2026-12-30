import "server-only";

import type { Locale } from "constants/locales";

import type { Resources } from "./en";
import { en } from "./en";
import { pl } from "./pl";
import { ru } from "./ru";
import { uk } from "./uk";

export type { Resources };

// a page hands the browser only its own language, so the bundle does not grow with each one
export const RESOURCES: Record<Locale, Resources> = { en, pl, ru, uk };
