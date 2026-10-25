"use client";

import { useState } from "react";
import { Navbar } from "@/components/landing/Navbar";
import { HeroSection } from "@/components/landing/HeroSection";
import { CategoryMarquee } from "@/components/landing/CategoryMarquee";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { BentoFeatures } from "@/components/landing/BentoFeatures";
import { PricingSection } from "@/components/landing/PricingSection";
import { TestimonialsSection } from "@/components/landing/TestimonialsSection";
import { FaqSection } from "@/components/landing/FaqSection";
import { PreFooterCta } from "@/components/landing/PreFooterCta";
import { Footer } from "@/components/landing/Footer";
import { OrderModal } from "@/components/landing/OrderModal";

export default function HomePage() {
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState("automated_monthly");

  function handleOpenOrderModal(plan = "automated_monthly") {
    setSelectedPlan(plan);
    setIsOrderModalOpen(true);
  }

  function handleCloseOrderModal() {
    setIsOrderModalOpen(false);
  }

  return (
    <div className="min-h-screen bg-surface flex flex-col selection:bg-primary-container selection:text-white">
      {/* 1. Header Navigation */}
      <Navbar onOpenOrderModal={handleOpenOrderModal} />

      {/* 2. Main Content Container */}
      <main className="w-full pt-20 flex-1 flex flex-col">
        {/* Hero Section */}
        <HeroSection onOpenOrderModal={handleOpenOrderModal} />

        {/* Category Marquee */}
        <CategoryMarquee />

        {/* How It Works (3 Steps) */}
        <HowItWorks />

        {/* Bento Features Grid */}
        <BentoFeatures />

        {/* Pricing Tiers */}
        <PricingSection onOpenOrderModal={handleOpenOrderModal} />

        {/* Verified Social Proof / Testimonials */}
        <TestimonialsSection />

        {/* FAQ Accordion */}
        <FaqSection />

        {/* Pre-Footer Action Banner */}
        <PreFooterCta onOpenOrderModal={handleOpenOrderModal} />
      </main>

      {/* 3. Footer */}
      <Footer />

      {/* 4. Interactive Order & Trial Modal */}
      <OrderModal
        isOpen={isOrderModalOpen}
        initialPlan={selectedPlan}
        onClose={handleCloseOrderModal}
      />
    </div>
  );
}
