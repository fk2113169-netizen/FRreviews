const STEPS = [
  {
    title: "You hand over the bill",
    text: "Your cashier points at the stand and says, “We’d love a review.” That is the whole job.",
    rule: "border-ink",
  },
  {
    title: "They hold their phone to it",
    text: "The stand has a chip inside, with no battery to charge. On an older phone, they scan the printed code.",
    rule: "border-brand",
  },
  {
    title: "They tell you how it went",
    text: "One tap opens your Google review page. Another sends you a private message. They choose.",
    rule: "border-sun",
  },
];

export function HowItWorks() {
  return (
    <section id="how" className="mx-auto max-w-[1240px] px-6 py-16 md:py-22">
      <h2 className="max-w-[700px] text-[clamp(32px,4vw,48px)] font-extrabold leading-[1.05] tracking-[-0.02em]">
        Three moments, and your staff only do one of them
      </h2>
      <ol className="mt-11 grid gap-9 md:grid-cols-3">
        {STEPS.map((step) => (
          <li key={step.title} className={`border-t-4 pt-5 ${step.rule}`}>
            <h3 className="text-2xl font-bold leading-tight">{step.title}</h3>
            <p className="mt-2 text-ink-soft">{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
