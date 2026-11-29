import { RoutePlaceholder } from "@/components/layout/RoutePlaceholder";
import { SOCIAL_CHANNELS } from "@/data/homepageContent";

export function generateStaticParams() {
  return SOCIAL_CHANNELS.map((channel) => ({
    platform: channel.platform.toLowerCase(),
  }));
}

export default async function ConnectPlatformPage({
  params,
}: {
  params: Promise<{ platform: string }>;
}) {
  const { platform } = await params;
  const formatted = platform.charAt(0).toUpperCase() + platform.slice(1);

  return (
    <RoutePlaceholder
      eyebrow="Official Media Channel"
      title={`Luxtronics on ${formatted}`}
      description={`Channel guide for Luxtronics ${formatted} reels, teardowns, and product demonstrations.`}
    />
  );
}
