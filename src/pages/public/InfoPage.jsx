export function InfoPage({ title, kicker, sections }) {
  return (
    <div className="max-w-3xl mx-auto px-5 py-14 space-y-8">
      <div className="pb-6 border-b border-[#00E995]/15">
        <p className="text-xs font-medium text-[#00E995]">{kicker}</p>
        <h1 className="font-display text-3xl font-bold text-[#F2FFF7] mt-1">{title}</h1>
      </div>
      <div className="space-y-6">
        {sections.map((s) => (
          <section key={s.heading} className="space-y-2">
            <h2 className="font-display text-lg font-semibold text-[#F2FFF7]">{s.heading}</h2>
            <p className="text-sm text-[#9CB7A8] leading-relaxed">{s.body}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
