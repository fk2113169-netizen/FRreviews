import { Hero } from "@/components/home/Hero";
import { HowItWorks } from "@/components/home/HowItWorks";
import { PrivateMessages } from "@/components/home/PrivateMessages";
import { KitsAndOrder } from "@/components/home/KitsAndOrder";
import { Questions } from "@/components/home/Questions";
import { SiteFooter } from "@/components/home/SiteFooter";

export default function HomePage() {
  return (
    <div id="top" className="text-[17px] leading-normal">
      <Hero />
      <main>
        <HowItWorks />
        <PrivateMessages />
        <KitsAndOrder>
          <Questions />
        </KitsAndOrder>
      </main>
      <SiteFooter />
    </div>
  );
}
