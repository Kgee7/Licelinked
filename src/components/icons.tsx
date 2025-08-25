import type { SVGProps } from "react";

export function Logo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M15 7h3a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-3" />
      <path d="M6 16H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
      <path d="M12 11.5V17.5" />
      <path d="M9 13.5V17.5" />
      <path d="M15 9.5V17.5" />
      <path d="M12 6.5V8.5" />
      <path d="M9 6.5V10.5" />
      <path d="M15 6.5V7.5" />
    </svg>
  );
}
