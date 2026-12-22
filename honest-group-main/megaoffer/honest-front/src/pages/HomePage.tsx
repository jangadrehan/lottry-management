import Hero from '../components/Hero';
import Offers from '../components/Offers';
import { HowItWorks } from '../components/Sections';

interface HomePageProps {
  onNavigate: (page: string, params?: Record<string, unknown>) => void;
}

export default function HomePage({ onNavigate }: HomePageProps) {
  return (
    <>
      <Hero onNavigate={onNavigate} />
      <Offers onNavigate={onNavigate} />
      <HowItWorks />
      {/* <StatsAndTestimonials /> */}
    </>
  );
}