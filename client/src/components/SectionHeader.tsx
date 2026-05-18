interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
}

export const SectionHeader = ({ eyebrow, title, subtitle }: SectionHeaderProps) => (
  <div className="space-y-3">
    {eyebrow ? <p className="text-xs font-semibold uppercase tracking-[0.22em] text-mint">{eyebrow}</p> : null}
    <h2 className="heading-md">{title}</h2>
    {subtitle ? <p className="max-w-3xl text-sm text-fog/70">{subtitle}</p> : null}
  </div>
);

