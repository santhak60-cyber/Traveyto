interface TraveytoLogoProps {
  className?: string;
  variant?: 'default' | 'inverted';
}

export function TraveytoLogo({
  className = 'w-12 h-12 shrink-0',
  variant = 'default',
}: TraveytoLogoProps) {
  const ringClass =
    variant === 'inverted'
      ? 'ring-2 ring-antique-gold/70 shadow-md'
      : 'ring-1 ring-antique-gold/50 shadow-sm';

  return (
    <span
      className={`inline-flex items-center justify-center rounded-full overflow-hidden bg-white ${ringClass} ${className}`}
    >
      <img
        src="/assets/aistudio/Logo.png_39e76eb6.png"
        alt="Traveyto — Make Moments Most Memorable"
        className="w-full h-full object-cover scale-[1.28]"
        draggable={false}
      />
    </span>
  );
}
