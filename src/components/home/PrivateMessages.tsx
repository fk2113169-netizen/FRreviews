export function PrivateMessages() {
  return (
    <section className="bg-sky">
      <div className="mx-auto grid max-w-[1240px] items-center gap-12 px-6 py-16 md:grid-cols-2 md:py-20">
        <div>
          <h2 className="text-[clamp(32px,4vw,48px)] font-extrabold leading-[1.05] tracking-[-0.02em]">
            Hear about a bad visit while you can still fix it
          </h2>
          <p className="mt-5 max-w-[520px] text-[19px]">
            Every customer sees the same two choices: review you on Google, or send you a private
            message with a number to reach them on.
          </p>
          <p className="mt-4 max-w-[520px]">
            We never hide the Google button from an unhappy customer. Google doesn’t allow it, and
            your listing isn’t worth the risk.
          </p>
        </div>
        <figure className="flex flex-col gap-3.5 rounded-[22px] bg-white p-6">
          <p className="text-xl font-bold">New message from your counter</p>
          <p className="rounded-[4px_18px_18px_18px] bg-[#d9f7d2] px-4.5 py-4 text-lg">
            “Food was great, but we waited 20 minutes to pay.”
          </p>
          <p className="self-end rounded-[18px_4px_18px_18px] bg-mist px-4.5 py-4 text-lg">
            Sorry about that. We’ve opened a second till for evenings.
          </p>
          <figcaption className="text-[15px] text-ink-soft">Example conversation</figcaption>
        </figure>
      </div>
    </section>
  );
}
