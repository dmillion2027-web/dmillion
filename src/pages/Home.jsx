import { Hero } from '../components/sections/Hero';
import { Collection } from '../components/sections/Collection';
import { Features } from '../components/sections/Features';
import { Newsletter } from '../components/sections/Newsletter';
import { SEO } from '../components/SEO';

export function Home() {
  return (
    <>
      <SEO 
        title="DMILLION | Luxury Fashion & Designer Handbags Canada"
        description="Discover premium luxury handbags and fashion accessories. One in a million. Crafting timeless elegance. Shop designer bags in Canada with free shipping."
        keywords="luxury handbags Canada, designer bags Toronto, premium leather handbags, luxury fashion Ontario, designer crossbody bags, luxury tote bags"
        url="https://dmillionluxury.ca"
      />
      <div className="min-h-screen">
        <Hero />
        <Collection />
        <Features />
        <Newsletter />
      </div>
    </>
  );
}
