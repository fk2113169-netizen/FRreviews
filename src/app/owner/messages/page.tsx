import { MessageList } from "@/components/owner/MessageList";
import { ownerPage } from "@/components/owner/OwnerFrame";
import { listMessages } from "@/lib/owner";

export default function OwnerMessagesPage() {
  return ownerPage(async (shop) => (
    <MessageList shopName={shop.name} messages={await listMessages(shop.id)} />
  ));
}
