interface BrandLogoProps {
  size?: 'sm' | 'md';
}

export function BrandLogo({ size = 'md' }: BrandLogoProps) {
  const dim = size === 'sm' ? 'h-6 w-6 text-xs' : 'h-8 w-8 text-[15px]';
  return (
    <span
      className={`inline-flex items-center justify-center rounded-md bg-[#141413] font-serif font-semibold leading-none text-white select-none shrink-0 ${dim}`}
      aria-hidden="true"
    >
      B
    </span>
  );
}
