type SectionTitleProps = {
  id?: string;
  as?: "h1" | "h2";
  className?: string;
  children: React.ReactNode;
};

export function SectionTitle({ id, as: Tag = "h2", className = "", children }: SectionTitleProps) {
  return (
    <Tag
      id={id}
      className={`text-3xl font-semibold tracking-tight text-balance md:text-5xl ${className}`}
    >
      {children}
    </Tag>
  );
}

export function SectionLead({
  className = "",
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return <p className={`mt-4 text-lg text-balance ${className}`}>{children}</p>;
}
