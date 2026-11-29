export type LanguageCode = "en" | "hi" | "fr" | "es" | "de";

export interface LanguageOption {
  code: LanguageCode;
  label: string;
  nativeLabel: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: "en", label: "English", nativeLabel: "English" },
  { code: "hi", label: "Hindi", nativeLabel: "हिन्दी" },
  { code: "fr", label: "French", nativeLabel: "Français" },
  { code: "es", label: "Spanish", nativeLabel: "Español" },
  { code: "de", label: "German", nativeLabel: "Deutsch" },
];

type TranslationMap = Record<string, Record<Exclude<LanguageCode, "en">, string>>;

export const PHRASE_TRANSLATIONS: TranslationMap = {
  // Header & Navigation
  "Deliver to": {
    hi: "डिलीवरी स्थान",
    fr: "Livrer à",
    es: "Enviar a",
    de: "Liefern nach",
  },
  "India": {
    hi: "भारत",
    fr: "Inde",
    es: "India",
    de: "Indien",
  },
  "Search": {
    hi: "खोजें",
    fr: "Rechercher",
    es: "Buscar",
    de: "Suchen",
  },
  "Search smartphones, audio, wearables...": {
    hi: "स्मार्टफोन, ऑडियो, वियरेबल्स खोजें...",
    fr: "Rechercher smartphones, audio, montres...",
    es: "Buscar teléfonos, audio, relojes...",
    de: "Smartphones, Audio, Wearables suchen...",
  },
  "WhatsApp Advisory": {
    hi: "व्हाट्सएप सलाह",
    fr: "Conseil WhatsApp",
    es: "Asesoría WhatsApp",
    de: "WhatsApp-Beratung",
  },
  "Advisory": {
    hi: "सलाह",
    fr: "Conseil",
    es: "Asesoría",
    de: "Beratung",
  },
  "Account": {
    hi: "खाता",
    fr: "Compte",
    es: "Cuenta",
    de: "Konto",
  },
  "Bag": {
    hi: "बैग",
    fr: "Panier",
    es: "Bolsa",
    de: "Tasche",
  },
  "All Categories": {
    hi: "सभी श्रेणियाँ",
    fr: "Toutes les catégories",
    es: "Todas las categorías",
    de: "Alle Kategorien",
  },
  "Shop All": {
    hi: "सभी उत्पाद",
    fr: "Tout voir",
    es: "Ver todo",
    de: "Alle Produkte",
  },
  "Shop All Products": {
    hi: "सभी उत्पाद देखें",
    fr: "Voir tous les produits",
    es: "Ver todos los productos",
    de: "Alle Produkte ansehen",
  },
  "Rugged Smartphones": {
    hi: "रग्ड स्मार्टफोन",
    fr: "Smartphones robustes",
    es: "Teléfonos resistentes",
    de: "Robuste Smartphones",
  },
  "Audio Devices": {
    hi: "ऑडियो डिवाइस",
    fr: "Appareils audio",
    es: "Dispositivos de audio",
    de: "Audiogeräte",
  },
  "Smart Wearables": {
    hi: "स्मार्ट वियरेबल्स",
    fr: "Objets connectés",
    es: "Wearables inteligentes",
    de: "Smarte Wearables",
  },
  "Charging Accessories": {
    hi: "चार्जिंग एक्सेसरीज़",
    fr: "Accessoires de charge",
    es: "Accesorios de carga",
    de: "Ladezubehör",
  },
  "Electronics Accessories": {
    hi: "इलेक्ट्रॉनिक्स एक्सेसरीज़",
    fr: "Accessoires électroniques",
    es: "Accesorios electrónicos",
    de: "Elektronik-Zubehör",
  },
  "Best Selling": {
    hi: "सबसे लोकप्रिय",
    fr: "Meilleures ventes",
    es: "Más vendidos",
    de: "Bestseller",
  },
  "New Arrivals": {
    hi: "नए उत्पाद",
    fr: "Nouveautés",
    es: "Novedades",
    de: "Neuheiten",
  },
  "More": {
    hi: "और देखें",
    fr: "Plus",
    es: "Más",
    de: "Mehr",
  },
  "Track Order": {
    hi: "ऑर्डर ट्रैक करें",
    fr: "Suivre la commande",
    es: "Rastrear pedido",
    de: "Bestellung verfolgen",
  },
  "Bulk Purchase": {
    hi: "थोक खरीद",
    fr: "Achat en gros",
    es: "Compra al por mayor",
    de: "Großeinkauf",
  },

  // Hero & Homepage Sections
  "Rugged Series · Direct Shipping Across India": {
    hi: "रग्ड सीरीज़ · पूरे भारत में सीधी डिलीवरी",
    fr: "Série Robuste · Livraison directe en Inde",
    es: "Serie Resistente · Envío directo en India",
    de: "Rugged-Serie · Direktversand in Indien",
  },
  "Built for the edge of everything.": {
    hi: "हर चुनौती के लिए निर्मित।",
    fr: "Conçu pour repousser toutes les limites.",
    es: "Diseñado para el límite de todo.",
    de: "Gebaut für extreme Anforderungen.",
  },
  "Shop Rugged Phones": {
    hi: "रग्ड फोन खरीदें",
    fr: "Voir les téléphones robustes",
    es: "Comprar teléfonos resistentes",
    de: "Robuste Handys kaufen",
  },
  "See the lineup": {
    hi: "लाइनअप देखें",
    fr: "Voir la gamme",
    es: "Ver la colección",
    de: "Kollektion ansehen",
  },
  "The Lineup": {
    hi: "मुख्य संग्रह",
    fr: "La gamme",
    es: "La colección",
    de: "Das Sortiment",
  },
  "Three ways to be unbreakable": {
    hi: "अटूट तकनीक के तीन रूप",
    fr: "Trois façons d'être incassable",
    es: "Tres formas de ser irrompible",
    de: "Drei Wege zu kompromissloser Stärke",
  },
  "View all products": {
    hi: "सभी उत्पाद देखें",
    fr: "Voir tous les produits",
    es: "Ver todos los productos",
    de: "Alle Produkte ansehen",
  },
  "Tested in the field": {
    hi: "फ़ील्ड में परखा गया",
    fr: "Testé sur le terrain",
    es: "Probado en el campo",
    de: "Im Einsatz getestet",
  },
  "Three Master Demonstrations": {
    hi: "तीन प्रमुख प्रदर्शन",
    fr: "Trois démonstrations phares",
    es: "Tres demostraciones maestras",
    de: "Drei Meister-Demonstrationen",
  },
  "From Our Catalogue": {
    hi: "हमारे कैटलॉग से",
    fr: "De notre catalogue",
    es: "De nuestro catálogo",
    de: "Aus unserem Katalog",
  },
  "Featured Inventory": {
    hi: "प्रमुख उत्पाद सूची",
    fr: "Inventaire vedette",
    es: "Inventario destacado",
    de: "Ausgewähltes Sortiment",
  },
  "Explore full inventory": {
    hi: "पूरा कैटलॉग देखें",
    fr: "Explorer tout l'inventaire",
    es: "Explorar todo el catálogo",
    de: "Gesamtes Sortiment entdecken",
  },
  "The Luxtronics Standard": {
    hi: "लक्सट्रॉनिक्स मानक",
    fr: "Le standard Luxtronics",
    es: "El estándar Luxtronics",
    de: "Der Luxtronics-Standard",
  },
  "Engineered for Confidence. Delivered with Care.": {
    hi: "भरोसे के लिए निर्मित। सावधानी से डिलीवर।",
    fr: "Conçu pour la confiance. Livré avec soin.",
    es: "Diseñado para la confianza. Entregado con cuidado.",
    de: "Für Vertrauen entwickelt. Mit Sorgfalt geliefert.",
  },
  "Marketplace Channels": {
    hi: "मार्केटप्लेस चैनल",
    fr: "Canaux marketplace",
    es: "Canales de marketplace",
    de: "Marktplatz-Kanäle",
  },
  "Shop Luxtronics On Premier Marketplaces": {
    hi: "प्रमुख मार्केटप्लेस पर लक्सट्रॉनिक्स खरीदें",
    fr: "Achetez Luxtronics sur les principales places de marché",
    es: "Compra Luxtronics en los principales marketplaces",
    de: "Luxtronics auf führenden Marktplätzen kaufen",
  },
  "The Signal · Official Media": {
    hi: "आधिकारिक मीडिया",
    fr: "Médias officiels",
    es: "Medios oficiales",
    de: "Offizielle Medien",
  },
  "Connect With Luxtronics": {
    hi: "लक्सट्रॉनिक्स से जुड़ें",
    fr: "Connectez-vous avec Luxtronics",
    es: "Conecta con Luxtronics",
    de: "Mit Luxtronics verbinden",
  },
  "Direct Client Advisory & VIP Support": {
    hi: "सीधी ग्राहक सलाह और वीआईपी सहायता",
    fr: "Conseil client direct et support VIP",
    es: "Asesoría directa y soporte VIP",
    de: "Direkte Kundenberatung & VIP-Support",
  },
  "Have Questions About a Device or Bulk Sourcing?": {
    hi: "किसी डिवाइस या थोक खरीद के बारे में प्रश्न हैं?",
    fr: "Des questions sur un appareil ou un achat en gros ?",
    es: "¿Preguntas sobre un dispositivo o compra al por mayor?",
    de: "Fragen zu einem Gerät oder Großbestellungen?",
  },
  "Contact Support Desk": {
    hi: "सपोर्ट डेस्क से संपर्क करें",
    fr: "Contacter le support",
    es: "Contactar soporte",
    de: "Support kontaktieren",
  },

  // Trust & Standard
  "Genuine Manufacturer Stock": {
    hi: "असली निर्माता स्टॉक",
    fr: "Stock fabricant authentique",
    es: "Stock original de fabricante",
    de: "Original Herstellerware",
  },
  "Pan-India Dispatch": {
    hi: "पूरे भारत में डिस्पैच",
    fr: "Expédition dans toute l'Inde",
    es: "Envío a toda la India",
    de: "Indienweiter Versand",
  },
  "Replacement Support": {
    hi: "रिप्लेसमेंट सहायता",
    fr: "Support de remplacement",
    es: "Soporte de reemplazo",
    de: "Ersatz-Support",
  },
  "GST Billing & COD Options": {
    hi: "जीएसटी बिलिंग और सीओडी विकल्प",
    fr: "Facturation GST et paiement à la livraison",
    es: "Facturación GST y contra reembolso",
    de: "GST-Rechnung & Nachnahme",
  },
  "Cash On Delivery": {
    hi: "कैश ऑन डिलीवरी",
    fr: "Paiement à la livraison",
    es: "Pago contra reembolso",
    de: "Nachnahme",
  },
  "Hassle-Free Returns": {
    hi: "आसान रिटर्न",
    fr: "Retours sans souci",
    es: "Devoluciones sencillas",
    de: "Unkomplizierte Rückgabe",
  },
  "Real-Time Tracking": {
    hi: "रीयल-टाइम ट्रैकिंग",
    fr: "Suivi en temps réel",
    es: "Seguimiento en tiempo real",
    de: "Echtzeit-Sendungsverfolgung",
  },
  "Product Concierge": {
    hi: "प्रोडक्ट सलाहकार",
    fr: "Conciergerie produit",
    es: "Asesor de producto",
    de: "Produktberatung",
  },

  // Cards, Catalogue, Product Detail, Cart & Footer
  "Details": {
    hi: "विवरण",
    fr: "Détails",
    es: "Detalles",
    de: "Details",
  },
  "View": {
    hi: "देखें",
    fr: "Voir",
    es: "Ver",
    de: "Ansehen",
  },
  "Featured": {
    hi: "विशेष",
    fr: "En vedette",
    es: "Destacado",
    de: "Empfohlen",
  },
  "Best Seller": {
    hi: "बेस्ट सेलर",
    fr: "Meilleure vente",
    es: "Más vendido",
    de: "Bestseller",
  },
  "Demo Item": {
    hi: "डेमो उत्पाद",
    fr: "Article démo",
    es: "Artículo demo",
    de: "Demo-Artikel",
  },
  "Demo estimate · Incl. GST": {
    hi: "डेमो अनुमान · जीएसटी सहित",
    fr: "Estimation démo · TTC",
    es: "Estimación demo · IVA incl.",
    de: "Demo-Schätzung · inkl. MwSt.",
  },
  "Featured Only": {
    hi: "केवल विशेष",
    fr: "En vedette uniquement",
    es: "Solo destacados",
    de: "Nur Empfohlene",
  },
  "New Arrivals (Demo)": {
    hi: "नए उत्पाद (डेमो)",
    fr: "Nouveautés (Démo)",
    es: "Novedades (Demo)",
    de: "Neuheiten (Demo)",
  },
  "Clear Filters": {
    hi: "फ़िल्टर हटाएँ",
    fr: "Effacer les filtres",
    es: "Limpiar filtros",
    de: "Filter zurücksetzen",
  },
  "Add to Bag": {
    hi: "बैग में जोड़ें",
    fr: "Ajouter au panier",
    es: "Añadir a la bolsa",
    de: "In die Tasche",
  },
  "Added to Bag": {
    hi: "बैग में जोड़ा गया",
    fr: "Ajouté au panier",
    es: "Añadido a la bolsa",
    de: "Hinzugefügt",
  },
  "Quantity": {
    hi: "मात्रा",
    fr: "Quantité",
    es: "Cantidad",
    de: "Menge",
  },
  "Configuration": {
    hi: "कॉन्फ़िगरेशन",
    fr: "Configuration",
    es: "Configuración",
    de: "Konfiguration",
  },
  "Key Highlights": {
    hi: "मुख्य विशेषताएँ",
    fr: "Points forts",
    es: "Características clave",
    de: "Highlights",
  },
  "Delivery Check (Demo)": {
    hi: "डिलीवरी जांच (डेमो)",
    fr: "Vérifier la livraison (Démo)",
    es: "Comprobar envío (Demo)",
    de: "Lieferprüfung (Demo)",
  },
  "Check": {
    hi: "जांचें",
    fr: "Vérifier",
    es: "Comprobar",
    de: "Prüfen",
  },
  "Product Dossier": {
    hi: "उत्पाद विवरणिका",
    fr: "Dossier produit",
    es: "Ficha del producto",
    de: "Produktdossier",
  },
  "Specifications, Compatibility & Care": {
    hi: "तकनीकी विवरण, संगतता और देखभाल",
    fr: "Spécifications, compatibilité et entretien",
    es: "Especificaciones, compatibilidad y cuidado",
    de: "Spezifikationen, Kompatibilität & Pflege",
  },
  "Frequently Bought Together": {
    hi: "अक्सर साथ खरीदे जाते हैं",
    fr: "Fréquemment achetés ensemble",
    es: "Comprados juntos habitualmente",
    de: "Häufig zusammen gekauft",
  },
  "Customers Also Viewed": {
    hi: "ग्राहकों ने यह भी देखा",
    fr: "Les clients ont aussi consulté",
    es: "Los clientes también vieron",
    de: "Kunden sahen auch",
  },
  "You May Also Like": {
    hi: "आपको यह भी पसंद आ सकता है",
    fr: "Vous aimerez aussi",
    es: "También te puede interesar",
    de: "Das könnte Ihnen auch gefallen",
  },
  "Customer Reviews & Ratings": {
    hi: "ग्राहक समीक्षाएँ और रेटिंग",
    fr: "Avis et notes clients",
    es: "Reseñas y valoraciones",
    de: "Kundenbewertungen",
  },
  "Recently Viewed Products": {
    hi: "हाल ही में देखे गए उत्पाद",
    fr: "Produits vus récemment",
    es: "Vistos recientemente",
    de: "Zuletzt angesehene Produkte",
  },
  "Frequently Asked Questions": {
    hi: "अक्सर पूछे जाने वाले प्रश्न",
    fr: "Questions fréquentes",
    es: "Preguntas frecuentes",
    de: "Häufig gestellte Fragen",
  },
  "Order Summary": {
    hi: "ऑर्डर सारांश",
    fr: "Récapitulatif",
    es: "Resumen del pedido",
    de: "Bestellübersicht",
  },
  "Your shopping bag is empty": {
    hi: "आपका शॉपिंग बैग खाली है",
    fr: "Votre panier est vide",
    es: "Tu bolsa está vacía",
    de: "Ihre Einkaufstasche ist leer",
  },
  "Browse Catalogue": {
    hi: "कैटलॉग देखें",
    fr: "Parcourir le catalogue",
    es: "Explorar catálogo",
    de: "Katalog durchsuchen",
  },
  "Shop": {
    hi: "खरीदारी",
    fr: "Boutique",
    es: "Tienda",
    de: "Shop",
  },
  "Marketplace Guides": {
    hi: "मार्केटप्लेस गाइड",
    fr: "Guides marketplace",
    es: "Guías marketplace",
    de: "Marktplatz-Guides",
  },
  "Customer Care": {
    hi: "ग्राहक सेवा",
    fr: "Service client",
    es: "Atención al cliente",
    de: "Kundenservice",
  },
  "Stay in the loop": {
    hi: "अपडेट प्राप्त करें",
    fr: "Restez informé",
    es: "Mantente al día",
    de: "Auf dem Laufenden bleiben",
  },
  "Subscribe": {
    hi: "सदस्यता लें",
    fr: "S'abonner",
    es: "Suscribirse",
    de: "Abonnieren",
  },
  "Previous": {
    hi: "पिछला",
    fr: "Précédent",
    es: "Anterior",
    de: "Zurück",
  },
  "Next": {
    hi: "अगला",
    fr: "Suivant",
    es: "Siguiente",
    de: "Weiter",
  },
  "All Curated Hardware": {
    hi: "सभी चयनित हार्डवेयर",
    fr: "Tout le matériel sélectionné",
    es: "Todo el hardware seleccionado",
    de: "Alle ausgewählten Geräte",
  },
  "Home": {
    hi: "होम",
    fr: "Accueil",
    es: "Inicio",
    de: "Startseite",
  },
};

export function translateText(text: string, lang: LanguageCode): string {
  if (lang === "en") return text;
  const trimmed = text.trim();
  if (!trimmed) return text;
  const direct = PHRASE_TRANSLATIONS[trimmed]?.[lang];
  if (!direct) return text;
  const leading = text.slice(0, text.indexOf(trimmed));
  const trailing = text.slice(text.indexOf(trimmed) + trimmed.length);
  return `${leading}${direct}${trailing}`;
}

