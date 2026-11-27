import Reveal from "./Reveal";

type SectionHeadingProps = {
  /** shown as a path label, e.g. "work" → ~/work */
  path: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  id?: string;
};

export default function SectionHeading({ path, title, description, align = "left", id }: SectionHeadingProps) {
  return (
    <Reveal className={align === "center" ? "text-center" : ""}>
      <p className="path-label">
        <b>~/</b>
        {path}
      </p>
      <h2 id={id} className={`display mt-4 max-w-3xl text-4xl text-white sm:text-5xl ${align === "center" ? "mx-auto" : ""}`}>
        {title}
      </h2>
      {description && <p className={`mt-4 max-w-2xl text-base leading-relaxed text-mist sm:text-lg ${align === "center" ? "mx-auto" : ""}`}>{description}</p>}
    </Reveal>
  );
}
