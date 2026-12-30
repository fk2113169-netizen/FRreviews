import type { Metadata } from "next";
import { AdminSignIn } from "@/components/admin/AdminSignIn";
import { OrderList } from "@/components/admin/OrderList";
import { Logo } from "@/components/Logo";
import { isAdmin } from "@/lib/admin";
import { countOrders, listOrders } from "@/lib/order-store";
import { STATUSES, type OrderStatus } from "@/lib/orders";

export const metadata: Metadata = {
  title: "Orders | FRreviews",
  description: "Private page.",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function AdminPage(props: { searchParams: Promise<{ show?: string | string[] }> }) {
  const frame = "mx-auto min-h-dvh w-full px-5 pb-12 pt-5 text-[17px] leading-normal";
  if (!(await isAdmin())) {
    return (
      <main className={`${frame} max-w-[460px]`}>
        <p className="mb-6">
          <Logo size="small" />
        </p>
        <AdminSignIn />
      </main>
    );
  }
  const { show } = await props.searchParams;
  const status: OrderStatus = STATUSES.find((s) => s === show) ?? "new";
  const [orders, counts] = await Promise.all([listOrders(status), countOrders()]);
  return (
    <main className={`${frame} max-w-[1100px]`}>
      <OrderList status={status} orders={orders} counts={counts} />
    </main>
  );
}
