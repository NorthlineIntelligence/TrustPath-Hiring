type CardProps = {
  children: React.ReactNode;
  className?: string;
  id?: string;
};

export function Card({ children, className = "", id }: CardProps) {
  return (
    <section
      id={id}
      className={`rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_18px_50px_rgba(23,52,100,0.06)] ${className}`}
    >
      {children}
    </section>
  );
}
