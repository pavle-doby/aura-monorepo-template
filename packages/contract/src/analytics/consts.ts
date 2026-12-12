// Every event captured in PostHog, by the API and by the web app. Add new events here so
// both sides share one name.
export enum AnalyticsEvent {
  // Web app, keyed by the signed-in person
  USER_LOGGED_IN = "user_logged_in",
  ACCOUNT_SIGNED_UP = "account_signed_up",
  ONBOARDING_COMPLETED = "onboarding_completed",
  PREFERENCES_UPDATED = "preferences_updated",
}
