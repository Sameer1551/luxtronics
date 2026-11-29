import { RoutePlaceholder } from "@/components/layout/RoutePlaceholder";
import { MARKETPLACE_CHANNELS } from "@/data/homepageContent";

export function generateStaticParams() {
  return MARKETPLACE_CHANNELS.map((channel) => ({
    channel: channel.name.toLowerCase(),
  }));
}

export default async function MarketplaceChannelPage({
  params,
}: {
  params: Promise<{ channel: string }>;
}) {
  const { channel } = await params;
  const formatted = channel.charAt(0).toUpperCase() + channel.slice(1);

  return (
    <RoutePlaceholder
      eyebrow="Verified Retail Channel"
      title={`Luxtronics on ${formatted}`}
      description={`Official ${formatted} storefront guide and bulk/enterprise inquiry channel. External marketplace store URLs will be linked once verified by the merchant.`}
    />
  );
}
