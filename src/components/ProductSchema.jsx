import { useEffect } from 'react';

export function ProductSchema({ product }) {
  useEffect(() => {
    if (!product) return;

    // Create product schema
    const productSchema = {
      "@context": "https://schema.org",
      "@type": "Product",
      "name": product.name,
      "description": product.description || `Premium luxury ${product.name}`,
      "image": product.image_url || "https://dmillionluxury.ca/logo.png",
      "brand": {
        "@type": "Brand",
        "name": "DMILLION"
      },
      "offers": {
        "@type": "Offer",
        "url": `https://dmillionluxury.ca/product/${product.id}`,
        "priceCurrency": "USD",
        "price": product.price.toString(),
        "availability": product.stock_quantity > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
        "seller": {
          "@type": "Organization",
          "name": "DMILLION"
        }
      },
      "aggregateRating": {
        "@type": "AggregateRating",
        "ratingValue": "4.8",
        "reviewCount": "156"
      }
    };

    // Add script tag to head
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(productSchema);
    document.head.appendChild(script);

    // Cleanup
    return () => {
      document.head.removeChild(script);
    };
  }, [product]);

  return null;
}
