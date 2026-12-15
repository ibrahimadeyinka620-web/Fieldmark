interface BrandEmblemProps {
  className?: string;
}

export function BrandEmblem({ className = 'h-8 w-8' }: BrandEmblemProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect width="36" height="36" rx="10" fill="#111E33" />
      <circle cx="18" cy="14" r="4.2" fill="#F59E0B" />
      <path
        d="M8.5 23.2C11.2 19.3 14.3 17.5 18 17.5C21.7 17.5 24.8 19.3 27.5 23.2"
        stroke="#F4F6F9"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        d="M11.8 27.2C13.8 24.7 15.9 23.6 18 23.6C20.1 23.6 22.2 24.7 24.2 27.2"
        stroke="#93C5FD"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </svg>
  );
}
