const QUESTIONS = [
  {
    q: "Do my customers need an app?",
    a: "No. The phone reads the stand by itself and opens your page in the browser.",
  },
  {
    q: "Which phones work?",
    a: "iPhones from the XR and XS onwards, and most Android phones with NFC switched on. Any other phone can scan the printed code on the stand.",
  },
  {
    q: "What if I move or change my business name?",
    a: "Message us on WhatsApp and we’ll point your stands to the new Google page. You keep the same stands.",
  },
  {
    q: "Does this follow Google’s review rules?",
    a: "Google allows you to ask customers for honest reviews. It doesn’t allow rewards for reviews, or asking only happy customers. That’s why everyone who taps sees the same choices.",
  },
];

export function Questions() {
  return (
    <section
      id="questions"
      className="mx-auto grid max-w-[1240px] gap-8 px-6 pb-16 md:grid-cols-[1fr_2fr] md:gap-16 md:pb-20"
    >
      <h2 className="text-[clamp(32px,4vw,48px)] font-extrabold leading-[1.05] tracking-[-0.02em]">
        Before you order
      </h2>
      <div>
        {QUESTIONS.map(({ q, a }) => (
          <details key={q} className="group border-b border-line">
            <summary className="flex cursor-pointer list-none justify-between gap-5 py-5 text-xl font-bold focus-visible:outline-3 focus-visible:outline-brand [&::-webkit-details-marker]:hidden">
              {q}
              <span aria-hidden="true" className="text-[28px] leading-none text-brand group-open:rotate-45">
                +
              </span>
            </summary>
            <p className="pb-6 pr-10 text-ink-soft">{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
