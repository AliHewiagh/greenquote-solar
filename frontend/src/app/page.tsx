import Link from "next/link";
import { Sun, Zap, Shield, TrendingDown } from "lucide-react";
import { Button } from "@/components/ui";

// Server Component - no 'use client' needed for static content
export default function HomePage() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-green-600 to-green-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">
              Solar Financing Made Simple
            </h1>
            <p className="mt-6 text-xl text-green-100">
              Get pre-qualified for solar panel financing in minutes. Compare
              rates, see your monthly payments, and start saving on energy
              costs.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/register">
                <Button
                  size="lg"
                  className="w-full sm:w-auto bg-white text-green-700 hover:bg-green-50"
                >
                  Get Started Free
                </Button>
              </Link>
              <Link href="/login">
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full sm:w-auto text-white bg-green-700"
                >
                  Sign In
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900">
              Why Choose GreenQuote?
            </h2>
            <p className="mt-4 text-lg text-gray-600">
              We make solar financing transparent and accessible
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <FeatureCard
              icon={<Zap className="h-8 w-8" />}
              title="Instant Quotes"
              description="Get pre-qualified in minutes with our streamlined application process."
            />
            <FeatureCard
              icon={<TrendingDown className="h-8 w-8" />}
              title="Competitive Rates"
              description="Compare offers from 5 to 15 year terms with transparent APR rates."
            />
            <FeatureCard
              icon={<Shield className="h-8 w-8" />}
              title="No Credit Impact"
              description="Pre-qualification doesn't affect your credit score."
            />
            <FeatureCard
              icon={<Sun className="h-8 w-8" />}
              title="Go Green"
              description="Join thousands of homeowners reducing their carbon footprint."
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-gray-900">
            Ready to Start Saving?
          </h2>
          <p className="mt-4 text-lg text-gray-600">
            Create your free account and get your personalized solar financing
            quote today.
          </p>
          <div className="mt-8">
            <Link href="/register">
              <Button size="lg">Create Free Account</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center gap-2 mb-4 md:mb-0">
              <Sun className="h-6 w-6 text-green-500" />
              <span className="text-white font-semibold">GreenQuote</span>
            </div>
            <p className="text-sm">
              &copy; {new Date().getFullYear()} GreenQuote. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

// Feature Card Component (could be extracted to separate file)
function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="text-center p-6">
      <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 text-green-600 mb-4">
        {icon}
      </div>
      <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-600">{description}</p>
    </div>
  );
}
