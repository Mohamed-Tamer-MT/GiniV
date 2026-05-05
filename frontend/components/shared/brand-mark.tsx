import { cn } from "@/lib/utils";

export function BrandMark({
  className,
  title = "giniV",
}: {
  className?: string;
  title?: string;
}) {
  return (
    <svg
      viewBox="0 0 96 96"
      role="img"
      aria-label={title}
      className={cn("h-11 w-11", className)}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="giniv-panel" x1="12" y1="10" x2="84" y2="86" gradientUnits="userSpaceOnUse">
          <stop stopColor="#162544" />
          <stop offset="1" stopColor="#243C72" />
        </linearGradient>
        <linearGradient id="giniv-accent" x1="24" y1="20" x2="74" y2="74" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F89B72" />
          <stop offset="1" stopColor="#F2C168" />
        </linearGradient>
      </defs>
      <rect x="6" y="6" width="84" height="84" rx="28" fill="url(#giniv-panel)" />
      <path
        d="M58.21 29.62c-3.26-2.52-7.26-3.96-11.94-3.96-10.64 0-18.77 7.92-18.77 18.83 0 10.94 8.13 18.85 18.61 18.85 3.92 0 7.48-.71 10.89-2.39V48.37H45.39v-7.83h20.52v25.61c-5.12 3.58-12.11 5.9-20.12 5.9-15.95 0-27.98-11.72-27.98-27.56C17.81 28.69 29.9 17 46.13 17c7.61 0 14.07 2.25 19.43 6.78l-7.35 5.84Z"
        fill="url(#giniv-accent)"
      />
      <path
        d="m57.44 24.78 9.17 0 8.02 14.17 8.02-14.17 9.54 0-12.1 20.11 11.35 18.6-9.61 0-7.2-11.95-7.19 11.95-9.51 0 11.29-18.6-11.78-20.11Z"
        fill="#F6EFE7"
        opacity="0.98"
      />
    </svg>
  );
}
