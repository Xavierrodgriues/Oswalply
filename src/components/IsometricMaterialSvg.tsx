export function IsometricMaterialSvg() {
  return (
    <svg
      viewBox="0 0 120 96"
      fill="none"
      aria-hidden="true"
      className="h-20 w-24 shrink-0 drop-shadow-md transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-105"
    >
      {/* Bottom 3D Sheet Layer */}
      <path
        d="M60 86L14 63L60 40L106 63L60 86Z"
        fill="#2B2B2B"
        stroke="#454545"
        strokeWidth="1.5"
      />
      <path d="M14 63V70L60 93V86L14 63Z" fill="#181818" />
      <path d="M106 63V70L60 93V86L106 63Z" fill="#222222" />

      {/* Middle 3D Sheet Layer */}
      <path d="M60 68L14 45L60 22L106 45L60 68Z" fill="#F2F2F2" />
      <path d="M14 45V52L60 75V68L14 45Z" fill="#D4D4D4" />
      <path d="M106 45V52L60 75V68L106 45Z" fill="#E5E5E5" />

      {/* Top 3D Coral-Orange Accent Sheet */}
      <path d="M60 50L14 27L60 4L106 27L60 50Z" fill="#FF6C37" />
      <path d="M14 27V34L60 57V50L14 27Z" fill="#D94F1E" />
      <path d="M106 27V34L60 57V50L106 27Z" fill="#E95A27" />
      <path d="M60 12L90 27L60 42L30 27L60 12Z" fill="#FF8C61" fillOpacity="0.45" />
    </svg>
  );
}
