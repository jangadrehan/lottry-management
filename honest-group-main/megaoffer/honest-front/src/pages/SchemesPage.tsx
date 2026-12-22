import { useLang } from '../hooks/useLang';
import Offers from '../components/Offers';

interface SchemesPageProps {
  onNavigate: (page: string, params?: Record<string, unknown>) => void;
}

export default function SchemesPage({ onNavigate }: SchemesPageProps) {
  const { lang } = useLang();

  return (
    <div>
      <Offers onNavigate={onNavigate} />
    </div>
  );
}