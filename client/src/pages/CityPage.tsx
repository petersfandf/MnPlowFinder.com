import { useRoute, useLocation } from "wouter";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ProviderCard } from "@/components/ProviderCard";
import providersData from "@/data/providers.json";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { ArrowLeft, MapPin } from "lucide-react";
import { useMemo } from "react";
import { SEO } from "@/components/SEO";
import { SUGGESTED_CITIES } from "@/data/cities";
import { getCityContent } from "@/data/cityContent";
import { cityPath, resolveCitySlug, directoryCities, slugify } from "@/lib/routes";

export function CityPage() {
  const [, params] = useRoute("/:slug");
  const [location] = useLocation();
  const rawSlug = params?.slug || location.split('/').filter(Boolean).pop() || "";
  const cityName = resolveCitySlug(rawSlug, directoryCities(SUGGESTED_CITIES, providersData)) || "";
  const content = cityName ? getCityContent(cityName, slugify(cityName)) : undefined;

  const cityProviders = useMemo(() => {
    if (!cityName) return [];
    const cityKey = slugify(cityName);
    return providersData.filter(p =>
      slugify(p.city) === cityKey || p.serviceAreas.some(area => slugify(area) === cityKey)
    );
  }, [cityName]);

  if (!content) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
        <h1 className="text-2xl font-bold mb-4">Page Not Found</h1>
        <Link href="/"><Button>Go Home</Button></Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <SEO title={content.title} description={content.description} canonical={`https://mnplowfinder.com${cityPath(cityName)}`} />
      <Navigation />
      
      <main className="container mx-auto px-4 py-12 flex-grow">
        <Link href="/">
          <a className="inline-flex items-center text-slate-500 hover:text-blue-600 mb-8 transition-colors">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Directory
          </a>
        </Link>

        <div className="max-w-4xl mx-auto">
          <header className="mb-12">
            <h1 className="text-3xl md:text-5xl font-extrabold text-slate-900 mb-6">{content.title}</h1>
            <p className="text-xl text-slate-600 leading-relaxed border-l-4 border-blue-500 pl-6 py-1 bg-white shadow-sm rounded-r-lg">
              {content.about}
            </p>
          </header>

          <section className="mb-16">
            <h2 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-2">
              <MapPin className="text-blue-500" />
              Featured Providers in {cityName}
            </h2>
            
            {cityProviders.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {cityProviders.map((provider) => (
                  <ProviderCard key={provider.id} provider={provider} />
                ))}
              </div>
            ) : (
              <p className="text-slate-500 italic">No specific providers listed for this area yet. Check back soon!</p>
            )}
          </section>

          <section className="bg-blue-900 text-white p-8 rounded-2xl text-center">
            <h2 className="text-2xl font-bold mb-4">Do you plow snow in {cityName}?</h2>
            <p className="text-blue-100 mb-6">
              Add your business to our {cityName} directory page for free and get more local customers.
            </p>
            <Link href="/#add-business">
              <Button size="lg" variant="secondary" className="font-bold">
                List Your Business
              </Button>
            </Link>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
