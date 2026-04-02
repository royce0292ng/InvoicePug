import type { CompanionBreed } from "@/types/companion";

interface CompanionAvatarProps {
  breed: CompanionBreed;
  isOpen: boolean;
  /** Extra className applied to the outer ring */
  className?: string;
}

/**
 * Breed-agnostic avatar shell.
 * Swap the emoji or swap this whole component when adding image-based breeds.
 */
export function CompanionAvatar({ breed, isOpen, className = "" }: CompanionAvatarProps) {
  return (
    <div
      className={[
        "relative flex h-14 w-14 items-center justify-center",
        "rounded-full border-2 border-amber-300 bg-amber-100",
        "text-3xl shadow-lg select-none cursor-pointer",
        "transition-transform duration-200",
        isOpen ? "scale-110 border-amber-400" : "hover:scale-105",
        className,
      ].join(" ")}
      aria-label={`${breed.name} companion`}
    >
      <span>{isOpen ? breed.emoji : breed.idleEmoji}</span>

      {/* Subtle pulse ring when closed to draw attention */}
      {!isOpen && (
        <span className="absolute inset-0 rounded-full border-2 border-amber-300 animate-ping opacity-30" />
      )}
    </div>
  );
}
