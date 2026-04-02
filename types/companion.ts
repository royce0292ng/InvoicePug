export interface CompanionBreed {
  id: string;
  name: string;
  /** Primary emoji / avatar when awake */
  emoji: string;
  /** Emoji when idle / sleeping */
  idleEmoji: string;
  /** Short description shown in breed selector (future) */
  tagline: string;
}

export interface CompanionAction {
  label: string;
  href: string;
}

export interface CompanionTip {
  id: string;
  message: string;
  actions?: CompanionAction[];
}

export interface CompanionState {
  isOpen: boolean;
  dismissedTips: string[];
  breedId: string;
}

/** Registry of available breeds. Add new breeds here as they are unlocked. */
export const BREEDS: CompanionBreed[] = [
  {
    id: "pug",
    name: "Pugsley",
    emoji: "🐶",
    idleEmoji: "😴",
    tagline: "Your friendly workshop pug",
  },
];
