// app/page.tsx
'use client';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import HeroSection from '@/components/sections/HeroSection';
import WhyUsSection from '@/components/sections/whyus';
import HowItWorksSection from '@/components/sections/howItWorks';
import CtaSection from '@/components/sections/Cta';
import HomeSections from '@/components/sections/HomeSections';
import MobileHome, { MobileCta } from '@/components/sections/MobileHome';


export default function HomeClient() {
  return (
    <div className="min-h-screen bg-white pb-16 md:pb-0">
      <Navbar />
      <main>
        {/* Phones: dedicated mobile layout */}
        <div className="md:hidden">
          <MobileHome />
        </div>
        {/* Tablet / desktop */}
        <div className="hidden md:block">
          <HeroSection />
          <HowItWorksSection />
          <WhyUsSection />
        </div>
        <HomeSections />
        <div className="md:hidden"><MobileCta /></div>
        <div className="hidden md:block"><CtaSection /></div>
      </main>
      <Footer />
    </div>
  );
}