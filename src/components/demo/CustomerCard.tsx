"use client";

import type { ReactNode } from "react";
import { StampCard } from "@/components/loyalty/StampCard";
import { CAFE, CUSTOMER, REWARD, STAMPS_NEEDED, useDemo } from "./loyalty";

export function CustomerCard({ qr }: { qr: ReactNode }) {
  const { stamps } = useDemo();
  return (
    <StampCard shop={CAFE} customer={CUSTOMER} stamps={stamps} needed={STAMPS_NEEDED} reward={REWARD}>
      {qr}
    </StampCard>
  );
}
