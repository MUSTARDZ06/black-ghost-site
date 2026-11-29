import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { Pricing } from "@/components/Pricing";
import { CinematicHero } from "@/components/landing/CinematicHero";
import { ComparisonMatrix } from "@/components/landing/ComparisonMatrix";
import { CompareSlider } from "@/components/landing/CompareSlider";
import { DeveloperApi } from "@/components/landing/DeveloperApi";
import { DirectorSuite } from "@/components/landing/DirectorSuite";
import { Faq } from "@/components/landing/Faq";
import { GenerationFeed } from "@/components/landing/GenerationFeed";
import { LuxuryFooter } from "@/components/landing/LuxuryFooter";
import { PluginMarketplace } from "@/components/landing/PluginMarketplace";
import { PromptLibrary } from "@/components/landing/PromptLibrary";
import { SavingsCalculator } from "@/components/landing/SavingsCalculator";
import { ShowcaseWall } from "@/components/landing/ShowcaseWall";
import { TrustMarquee } from "@/components/landing/TrustMarquee";
import { WallOfLove } from "@/components/landing/WallOfLove";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-void">
      <Navbar />
      <CinematicHero />
      <TrustMarquee />
      <ShowcaseWall />
      <CompareSlider />
      <SavingsCalculator />
      <DirectorSuite />
      <PluginMarketplace />
      <GenerationFeed />
      <PromptLibrary />
      <DeveloperApi />
      <ComparisonMatrix />
      <WallOfLove />
      <Pricing />
      <Faq />
      <LuxuryFooter />
      <Footer />
    </main>
  );
}
