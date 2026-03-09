import Header from "@/components/landing/Header";
import Hero from "@/components/landing/Hero";
import SocialProof from "@/components/landing/SocialProof";
import Features from "@/components/landing/Features";
import Demo from "@/components/landing/Demo";
import Templates from "@/components/landing/Templates";
import CTA from "@/components/landing/CTA";
import Footer from "@/components/landing/Footer";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <Hero />
      <SocialProof />
      <Features />
      <Demo />
      <Templates />
      <CTA />
      <Footer />
    </div>
  );
};

export default Index;
