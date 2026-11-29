import { RoutePlaceholder } from "@/components/layout/RoutePlaceholder";
import { BRAND_INFO } from "@/data/homepageContent";

export default function ContactPage() {
  return (
    <RoutePlaceholder
      eyebrow="Direct Client Advisory"
      title="Contact Support Desk"
      description={`Reach our Noida office (${BRAND_INFO.address}) or call ${BRAND_INFO.phonePrimary} for device specifications, bulk sourcing, and order assistance.`}
    />
  );
}

