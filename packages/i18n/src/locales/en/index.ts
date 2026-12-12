import { auth } from "./auth";
import { common } from "./common";
import { home } from "./home";
import { metadata } from "./metadata";
import { nav } from "./nav";
import { onboarding } from "./onboarding";
import { settings } from "./settings";

const en = {
  ...common,
  metadata,
  auth,
  home,
  nav,
  onboarding,
  settings,
};

export default en;
