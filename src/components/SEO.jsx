import { Helmet } from 'react-helmet-async';

export function SEO({ 
  title = 'DMILLION | Luxury Fashion & Designer Handbags Canada',
  description = 'Discover DMILLION luxury fashion - premium designer handbags, leather accessories, and sophisticated fashion pieces. Shop luxury bags in Canada with secure checkout and fast shipping.',
  keywords = 'luxury handbags Canada, designer bags, leather handbags, premium fashion, luxury accessories, designer leather bags',
  image = 'https://dmillionluxury.ca/logo.png',
  url = 'https://dmillionluxury.ca',
  type = 'website'
}) {
  const fullTitle = title.includes('DMILLION') ? title : `${title} | DMILLION`;
  
  return (
    <Helmet>
      {/* Primary Meta Tags */}
      <title>{fullTitle}</title>
      <meta name="title" content={fullTitle} />
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords} />
      
      {/* Open Graph / Facebook */}
      <meta property="og:type" content={type} />
      <meta property="og:url" content={url} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image} />
      
      {/* Twitter */}
      <meta property="twitter:card" content="summary_large_image" />
      <meta property="twitter:url" content={url} />
      <meta property="twitter:title" content={fullTitle} />
      <meta property="twitter:description" content={description} />
      <meta property="twitter:image" content={image} />
      
      {/* Canonical */}
      <link rel="canonical" href={url} />
    </Helmet>
  );
}
