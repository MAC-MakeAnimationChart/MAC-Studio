// Browser-storage keys that more than one module needs to know about (see lib/storage-cleanup.ts for
// how long each kind of data is kept). Add a new key here, and give it a lifetime in the cleanup.

// "who is logged in" marker (demo session)
export const USER_KEY = "mac-studio:user";
// when the logged-in browser was last used, to expire an abandoned login
export const USER_SEEN_KEY = "mac-studio:user-seen";
// email -> last time that account was used in this browser, to drop saved data of abandoned accounts
export const ACCOUNTS_SEEN_KEY = "mac-studio:accounts-seen";

// saved datasets / charts of one account (current format version, see lib/saved.ts)
export const SAVED_PREFIX = "mac-studio:saved:v3:";
// any saved-data key of any format version
export const SAVED_ANY_VERSION = /^mac-studio:saved:v(\d+):/;
// half-finished social logins (lib/social-auth.ts)
export const SOCIAL_PENDING_PREFIX = "mac-studio:social:";
// sessionStorage: a chart a guest tried to save, held while they log in or sign up (lib/session.ts).
// Tab-scoped, so it needs no cleanup rule.
export const PENDING_SAVE_KEY = "mac-studio:pending-save";
// sessionStorage: the file and step of an unfinished /start flow, so a refresh does not send the user back to upload.
// Tab-scoped, so it needs no cleanup rule.
export const START_DRAFT_KEY = "mac-studio:start-draft";
