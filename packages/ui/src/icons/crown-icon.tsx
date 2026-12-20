type CrownIconProps = { className?: string };

export function CrownIcon({ className }: CrownIconProps) {
  return (
    <svg className={className} viewBox="0 0 18 14" aria-hidden="true">
      <path d="M2 4.2 5.6 7 9 1.8 12.4 7 16 4.2 14.8 12H3.2z" />
    </svg>
  );
}
