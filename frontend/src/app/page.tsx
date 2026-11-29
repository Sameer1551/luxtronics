import { HeroSection } from "@/components/home/HeroSection";
import { TrustStrip } from "@/components/home/TrustStrip";
import { FeaturedLineup } from "@/components/home/FeaturedLineup";
import { MasterDemonstrations } from "@/components/home/MasterDemonstrations";
import { FeaturedInventory } from "@/components/home/FeaturedInventory";
import { LuxtronicsStandard } from "@/components/home/LuxtronicsStandard";
import { MarketplaceSection } from "@/components/home/MarketplaceSection";
import { SocialMediaSection } from "@/components/home/SocialMediaSection";
import { VIPSupportSection } from "@/components/home/VIPSupportSection";

export default function HomePage() {
  return (
    <main id="main-content" className="flex-1">
      <HeroSection />
      <TrustStrip />
      <FeaturedLineup />
      <MasterDemonstrations />
      <FeaturedInventory />
      <LuxtronicsStandard />
      <MarketplaceSection />
      <SocialMediaSection />
      <VIPSupportSection />
    </main>
  );
}
