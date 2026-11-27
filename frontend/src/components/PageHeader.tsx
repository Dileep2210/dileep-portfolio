import type { ReactNode } from "react";

export default function PageHeader({ eyebrow, title, description, children }: { eyebrow: string; title: string; description?: string; children?: ReactNode }) {
  return (
    <header className="wrap pb-12 pt-32 sm:pt-40">
      <p className="path-label">
        <b>~/</b>
        {eyebrow.toLowerCase()}
      </p>
      <h1 className="display mt-4 max-w-4xl text-5xl text-white sm:text-6xl">{title}</h1>
      {description && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-mist">{description}</p>}
      {children}
    </header>
  );
}
