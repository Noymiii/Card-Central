import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getTrendingProducts } from "@/lib/data/products";
import ProductCard from "@/components/ProductCard";
import { Hero, Features } from "@/components/LandingPageBlocks";

export const revalidate = 60; // seconds

export default async function Home() {
  const trendingProducts = await getTrendingProducts(8);

  return (
    <div className="flex flex-col min-h-screen bg-white">

      <Hero />
      <Features />

      {/* TRENDING PRODUCTS */}
      <section className="py-16 bg-white relative">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">

          <div className="flex flex-col items-center justify-center mb-12 text-center">
            <h2 className="text-2xl font-bold text-[#1a1a2e] mb-3">Trending Hits</h2>
            <p className="text-gray-500 max-w-md text-sm leading-relaxed">The most popular listings right now. All singles are protected by our exclusive 15-minute checkout lock.</p>
          </div>

          {trendingProducts.length === 0 ? (
            <div className="text-center py-16 border border-gray-200 w-full mb-12 bg-gray-50 rounded-2xl">
              <p className="text-[#1a1a2e] font-semibold mb-2">No products listed yet!</p>
              <p className="text-xs text-gray-400">Check back soon — new arrivals are on the way!</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-12">
              {trendingProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          <div className="flex justify-center">
            <Link href="/catalog" className="btn-primary flex items-center gap-2 px-8 py-3">
              View Entire Collection <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
}
