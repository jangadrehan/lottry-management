import { ReactNode } from "react";

export interface Offer {
  endDate: ReactNode;
  id: number;
  partNumber: number;
  titleGu: string;
  titleEn: string;
  status: 'active' | 'completed' | 'upcoming';
  prize: string;
  members: number;
  date?: string;
}

export interface Round {
  id: number;
  nameGu: string;
  nameEn: string;
}

export const rounds: Round[] = [
  { id: 1, nameGu: 'ગિફ્ટ રાઉન્ડ 1', nameEn: 'Gift Round 1' },
  { id: 2, nameGu: 'ગિફ્ટ રાઉન્ડ 2', nameEn: 'Gift Round 2' },
  { id: 3, nameGu: 'ગિફ્ટ રાઉન્ડ 3', nameEn: 'Gift Round 3' },
  { id: 4, nameGu: 'મેગા રાઉન્ડ', nameEn: 'Mega Round' },
];

export const offers: Offer[] = [
  {
    id: 45, partNumber: 45, titleGu: 'ભવ્ય ઓફર ભાગ-45', titleEn: 'Grand Offer Part-45', status: 'active', prize: '₹35,000+', members: 1200,
    endDate: undefined
  },
  {
    id: 44, partNumber: 44, titleGu: 'ભવ્ય ઓફર ભાગ-44', titleEn: 'Grand Offer Part-44', status: 'active', prize: '₹35,000+', members: 1500, date: '2024-12-11',
    endDate: undefined
  },
  {
    id: 43, partNumber: 43, titleGu: 'ભવ્ય ઓફર ભાગ-43', titleEn: 'Grand Offer Part-43', status: 'completed', prize: '₹35,000+', members: 1400, date: '2024-11-20',
    endDate: undefined
  },
  {
    id: 42, partNumber: 42, titleGu: 'ભવ્ય ઓફર ભાગ-42', titleEn: 'Grand Offer Part-42', status: 'completed', prize: '₹35,000+', members: 1350, date: '2024-10-15',
    endDate: undefined
  },
  {
    id: 41, partNumber: 41, titleGu: 'ભવ્ય ઓફર ભાગ-41', titleEn: 'Grand Offer Part-41', status: 'completed', prize: '₹35,000+', members: 1300, date: '2024-09-10',
    endDate: undefined
  },
  {
    id: 40, partNumber: 40, titleGu: 'ભવ્ય ઓફર ભાગ-40', titleEn: 'Grand Offer Part-40', status: 'completed', prize: '₹35,000+', members: 1250, date: '2024-08-05',
    endDate: undefined
  },
];

export const prizes = [
  { nameGu: 'કાર', nameEn: 'Car', icon: '🚗', count: 5 },
  { nameGu: 'ટ્રેક્ટર', nameEn: 'Tractor', icon: '🚜', count: 2 },
  { nameGu: 'સ્કૂટર', nameEn: 'Scooter', icon: '🛵', count: 8 },
  { nameGu: 'સોનું', nameEn: 'Gold', icon: '🥇', count: 10 },
  { nameGu: 'ચાંદી', nameEn: 'Silver', icon: '🥈', count: 15 },
  { nameGu: 'રોકડ', nameEn: 'Cash', icon: '💰', count: 100 },
];

export const teamMembers = [
  { nameGu: 'ભરતભાઈ વિકમગામી', nameEn: 'Bharatbhai Vikamgami', roleGu: 'પ્રજાપતિ', roleEn: 'President', phone: '97264 14412' },
  { nameGu: 'મહાવીરભાઈ ચાવડા', nameEn: 'Mahavírbhai Chavda', roleGu: 'પ્રધાન', roleEn: 'Director', phone: '96240 65453' },
  { nameGu: 'ઇસ્માઇલ ખલીફા', nameEn: 'Ismail Khalifa', roleGu: 'સહ-સ્થાપક', roleEn: 'Co-Founder', phone: '99139 27888' },
];
