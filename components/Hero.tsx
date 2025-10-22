import { Button } from "./ui/button";

export function Hero() {
  return (
    <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
      <div className="container mx-auto px-4 py-20">
        <div className="max-w-2xl">
          <h2 className="text-5xl mb-4">New Season Arrivals</h2>
          <p className="text-xl mb-8 text-blue-100">
            Discover the latest tech gadgets and accessories. Premium quality at unbeatable prices.
          </p>
          <div className="flex gap-4">
            <Button size="lg" variant="secondary">
              Shop Now
            </Button>
            <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-blue-600">
              Learn More
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
