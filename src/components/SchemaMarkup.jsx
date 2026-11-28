export function SchemaMarkup() {
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "DMILLION",
    "alternateName": "DMILLION Luxury Fashion",
    "url": "https://dmillionluxury.ca",
    "logo": "https://dmillionluxury.ca/logo.png",
    "description": "Luxury fashion and designer handbags store in Canada. Premium leather accessories and sophisticated fashion pieces.",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "1580 Kingston Rd",
      "addressLocality": "Pickering",
      "addressRegion": "Ontario",
      "postalCode": "L1V6M6",
      "addressCountry": "CA"
    },
    "contactPoint": {
      "@type": "ContactPoint",
      "contactType": "Customer Service",
      "email": "dmillion2027@gmail.com",
      "telephone": "+1-289-200-3045",
      "areaServed": "CA",
      "availableLanguage": ["en"]
    },
    "sameAs": [
      "https://www.instagram.com/dmillion2026",
      "https://tiktok.com/@dmillion2027",
      "https://facebook.com/dmillion2027"
    ]
  };

  const localBusinessSchema = {
    "@context": "https://schema.org",
    "@type": "Store",
    "name": "DMILLION Luxury Fashion",
    "image": "https://dmillionluxury.ca/logo.png",
    "url": "https://dmillionluxury.ca",
    "telephone": "+1-289-200-3045",
    "email": "dmillion2027@gmail.com",
    "priceRange": "$$$$",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "1580 Kingston Rd",
      "addressLocality": "Pickering",
      "addressRegion": "Ontario",
      "postalCode": "L1V6M6",
      "addressCountry": "CA"
    },
    "geo": {
      "@type": "GeoCoordinates",
      "latitude": "43.8384",
      "longitude": "-79.0893"
    },
    "openingHoursSpecification": [
      {
        "@type": "OpeningHoursSpecification",
        "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
        "opens": "00:00",
        "closes": "23:59"
      }
    ],
    "currenciesAccepted": "CAD",
    "paymentAccepted": "Cash, Credit Card, Debit Card",
    "areaServed": {
      "@type": "Country",
      "name": "Canada"
    }
  };

  const webSiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "DMILLION",
    "url": "https://dmillionluxury.ca",
    "potentialAction": {
      "@type": "SearchAction",
      "target": {
        "@type": "EntryPoint",
        "urlTemplate": "https://dmillionluxury.ca/collection?search={search_term_string}"
      },
      "query-input": "required name=search_term_string"
    }
  };

  const businessSchema = {
    "@context": "https://schema.org",
    "@type": "ECommerce",
    "name": "DMILLION Luxury Fashion",
    "url": "https://dmillionluxury.ca",
    "image": "https://dmillionluxury.ca/logo.png",
    "description": "Premium luxury fashion store specializing in designer handbags and leather accessories. Shop luxury bags in Canada.",
    "areaServed": "CA",
    "availableLanguage": "en",
    "potentialAction": {
      "@type": "BuyAction",
      "target": "https://dmillionluxury.ca/collection"
    }
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webSiteSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(businessSchema) }}
      />
    </>
  );
}
