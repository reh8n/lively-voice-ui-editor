import type { ReactNode } from "react";

export function Section({
  title,
  children,
  right,
  id,
}: {
  id?: string;
  title: string;
  children: ReactNode;
  right?: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-4 rounded-[18px] border-b border-app-border px-4 py-3.5">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-[12px] tracking-[0.14em] text-app-flare uppercase">
          {title}
        </h2>
        {right}
      </div>
      <div className="mt-2">{children}</div>
    </section>
  );
}
