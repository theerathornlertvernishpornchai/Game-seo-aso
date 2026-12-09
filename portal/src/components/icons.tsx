const paths = {
  play: "M8 5v14l11-7L8 5Z",
  close: "m6 6 12 12M18 6 6 18",
  chevron: "m9 6 6 6-6 6",
  external: "M13 5h6v6m0-6-8 8m7 0v6H5V6h6",
  eye: "M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12Z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
};

export function Icon({ name }: { name: keyof typeof paths | "forward" | "back" }) {
  if (name === "forward" || name === "back") {
    return (
      <svg className="icon icon-navigation" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <circle cx="12" cy="12" r="10" strokeWidth="1.4" />
        <path d={name === "forward" ? "m10.5 8 4 4-4 4" : "m13.5 8-4 4 4 4"} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  return <svg className="icon" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>;
}

export function BrandMark() {
  return (
    <svg className="brand-mark" aria-hidden="true" viewBox="0 0 48 48" fill="none">
      <rect width="48" height="48" rx="13" fill="#b9fa69" />
      <path d="M31 15a12 12 0 1 0 4 9h-9m-2 10 12-17" stroke="#102821" strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="37.5" cy="14" r="2.3" fill="#102821" />
    </svg>
  );
}
