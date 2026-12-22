// src/hooks/useLang.ts
import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type Language = 'gu' | 'en';

interface Translations {
  [key: string]: {
    gu: string;
    en: string;
  };
}

export const translations: Translations = {
  // ── Navbar ──
  home: { gu: 'હોમ', en: 'Home' },
  login: { gu: 'લૉગિન', en: 'Login' },
  register: { gu: 'નોંધણી', en: 'Register' },
  results: { gu: 'પરિણામ', en: 'Results' },
  schemes: { gu: 'ઓફર્સ', en: 'Offers' },
  contact: { gu: 'સંપર્ક', en: 'Contact' },
  langToggle: { gu: 'EN', en: 'GU' },

  // ── Hero ──
  tagline: { gu: 'જમો અને જીતો....ખરીદો અને જીતો.....', en: 'Prizes are Guaranteed... Again and Again!' },
  joinNow: { gu: 'હવે જોડાઓ', en: 'Join Now' },
  viewResults: { gu: 'પરિણામ જુઓ', en: 'View Results' },
  totalPrizes: { gu: 'કુલ ઇનામ', en: 'Total Prizes' },
  members: { gu: 'સભ્યો', en: 'Members' },
  currentPart: { gu: 'Live', en: 'Live' },
  loading: { gu: 'લોડ થઈ રહ્યું છે...', en: 'Loading...' },
  noImages: { gu: 'કોઈ છબી ઉપલબ્ધ નથી', en: 'No images available' },
  securePayment: { gu: 'સુરક્ષિત પેમેન્ટ', en: 'Secure Payment' },
  instantResults: { gu: 'તરત રિઝલ્ટ', en: 'Instant Results' },
  trusted: { gu: '100% વિશ્વાસ', en: '100% Trusted' },

  // ── Offers ──
  part: { gu: 'ભાગ', en: 'Part' },
  info: { gu: 'માહિતી', en: 'Info' },
  result: { gu: 'પરિણામ', en: 'Result' },
  offersBadge: { gu: 'ઓફર્સ', en: 'OFFERS' },
  megaOffers: { gu: 'મેગા ઓફર્સ', en: 'Mega Offers' },
  // offersDesc: { gu: 'ભાગ 1 થી 31ની ભવ્ય સફળતા બાદ — ભાગ-45નો ભવ્ય પ્રારંભ', en: 'After the grand success of Part 1 to 31 — Grand beginning of Part-45' },
  loadError: { gu: 'ડેટા લોડ કરવામાં ભૂલ: ', en: 'Failed to load: ' },
  retry: { gu: 'ફરી પ્રયાસ કરો', en: 'Retry' },
  noOffers: { gu: 'કોઈ ઓફર મળી નથી', en: 'No offers found' },

  // ── Contact Page ──
  contactUs: { gu: 'સંપર્ક કરો', en: 'Contact Us' },
  contactSub: { gu: 'અમારો સંપર્ક કરો — અમે મદદ કરવા સદૈવ તૈયાર છીએ', en: 'Reach out to us — we are always here to help' },
  contactBadge: { gu: 'સંપર્ક', en: 'CONTACT US' },
  name: { gu: 'નામ', en: 'Name' },
  namePlaceholder: { gu: 'તમારું નામ દાખલ કરો', en: 'Enter your name' },
  mobile: { gu: 'મોબાઇલ નંબર', en: 'Mobile Number' },
  mobilePlaceholder: { gu: '10 અંકનો નંબર', en: '10-digit mobile number' },
  userId: { gu: 'યુઝર ID', en: 'User ID' },
  userIdPlaceholder: { gu: 'યુઝર ID દાખલ કરો', en: 'Enter User ID' },
  schemeOptional: { gu: 'સ્કીમ (વૈકલ્પિક)', en: 'Scheme (Optional)' },
  selectScheme: { gu: '— સ્કીમ પસંદ કરો —', en: '— Select Scheme —' },
  subject: { gu: 'વિષય', en: 'Subject' },
  subjectPlaceholder: { gu: 'સંદેશ વિષય દાખલ કરો', en: 'Enter message subject' },
  message: { gu: 'સંદેશ', en: 'Message' },
  messagePlaceholder: { gu: 'તમારો સંદેશ અહીં લખો...', en: 'Write your message here...' },
  send: { gu: 'સંદેશ મોકલો', en: 'Send Message' },
  sending: { gu: 'મોકલી રહ્યા છીએ...', en: 'Sending...' },
  nameRequired: { gu: 'કૃપા કરી નામ દાખલ કરો', en: 'Please enter your name' },
  mobileInvalid: { gu: 'કૃપા કરી માન્ય 10 અંકનો મોબાઇલ નંબર દાખલ કરો', en: 'Please enter a valid 10-digit mobile number' },
  subjectRequired: { gu: 'કૃપા કરી વિષય દાખલ કરો', en: 'Please enter a subject' },
  messageRequired: { gu: 'કૃપા કરી સંદેશ દાખલ કરો', en: 'Please enter your message' },
  successMessage: { gu: 'તમારો સંદેશ સફળતાપૂર્વક મોકલાઈ ગયો!', en: 'Your message has been sent successfully!' },
  errorFallback: { gu: 'કંઈક ખોટું થયું. કૃપા કરી ફરી પ્રયાસ કરો.', en: 'Something went wrong. Please try again.' },
  // addressValue: { gu: 'NH-48, ટોકરલા, સુરેન્દ્રનગર', en: 'NH-48, Tokrala, Surendranagar' },
  // infoEmail: { gu: 'contact@snhighwayfoodmall.in', en: 'contact@snhighwayfoodmall.in' },
  // infoPhone: { gu: '+91 91049 51111', en: '+91 91049 51111' },

  // ── Stats ──
  stat1Label: { gu: 'કુલ ઇનામ', en: 'Total Prizes' },
  stat2Label: { gu: 'ઓફર ભાગ', en: 'Offer Parts' },
  stat3Label: { gu: 'ગેરંટી', en: 'Guarantee' },
  stat4Label: { gu: 'ઇનામ', en: 'Prize' },

  // ── How it Works ──
  howItWorks: { gu: 'કેવી રીતે ભાગ લેવો?', en: 'How it Works' },
  step1: { gu: 'નોંધણી કરો', en: 'Register' },
  step1Desc: { gu: 'ઓફરમાં ભાગ લઈ નોંધણી કરો', en: 'Register to participate in offer' },
  step2: { gu: 'ટિકિટ ખરીદો', en: 'Buy Ticket' },
  step2Desc: { gu: 'ભાગ લઈ ટિકિટ ખરીદો', en: 'Buy your ticket to participate' },
  step3: { gu: 'ઇનામ જીતો', en: 'Win Prize' },
  step3Desc: { gu: 'ભાગ્ય અજમાવો અને ઇનામ જીતો', en: 'Try your luck and win prizes' },

  // ── Login ──
  loginTitle: { gu: 'લૉગિન', en: 'Login' },
  password: { gu: 'પાસવર્ડ', en: 'Password' },
  forgotPassword: { gu: 'પાસવર્ડ ભૂલ્યા?', en: 'Forgot Password?' },
  noAccount: { gu: 'ખાતું નથી?', en: 'No account?' },
  signUp: { gu: 'સાઇન અપ', en: 'Sign Up' },
  enterEmailError: { gu: 'કૃપા કરીને તમારું ઇમેઇલ દાખલ કરો', en: 'Please enter your email' },
  noAccountFound: { gu: 'કોઈ ખાતું મળ્યું નથી. કૃપા કરીને પહેલા નોંધણી કરો.', en: 'No account found. Please register first.' },
  otpSent: { gu: 'ઓટીપી સફળતાપૂર્વક મોકલવામાં આવ્યો!', en: 'OTP sent successfully!' },
  verifying: { gu: 'ચકાસી રહ્યા છીએ...', en: 'Verifying...' },
  createAccount: { gu: 'ખાતું બનાવો', en: 'Create Account' },
  resultSoon: { gu: 'નું પરિણામ ટૂંક સમયમાં આવશે', en: 'coming soon' },
  enterValidMobile: { gu: 'કૃપા કરી સાચો મોબાઈલ નંબર નાખો', en: 'Please enter a valid mobile number' },
  selectRoundPlaceholder: { gu: 'રાઉન્ડ પસંદ કરો...', en: 'Select round...' },
  enterMobileLabel: { gu: 'તમારો મોબાઈલ નંબર નાખો અને સબમીટ કરો', en: 'Enter your mobile number and submit' },
  enterMobilePlaceholder: { gu: 'મોબાઈલ નંબર નાખો...', en: 'Enter mobile number...' },
  submitBtn: { gu: 'સબમીટ', en: 'Submit' },

  footerDesc: { gu: 'પ્રમાણિક અને પારદર્શક સમયબદ્ધ અને સુવિધા જૂની અને જાણીતી ...', en: 'Another name for trust is Honest Group. With over 45 successful offers...' },
  quickLinks: { gu: 'ઝડપી લિંક્સ', en: 'Quick Links' },
  allRights: { gu: 'બધા હકો આરક્ષિત', en: 'All rights reserved' },
  clickForInfo: { gu: 'માહિતી માટે ક્લિક કરો', en: 'Click for Info' },
  clickForResult: { gu: 'પરિણામ માટે ક્લિક કરો', en: 'Click for Result' },
  contactTitle: { gu: 'અમારો સંપર્ક', en: 'Contact Us' },
  address: { gu: 'સરનામું', en: 'Address' },
  phone: { gu: 'ફોન', en: 'Phone' },
  contactInfo: { gu: 'સંપર્ક માહિતી', en: 'Contact Information' },
  registrationNo: { gu: 'નોંધણી', en: 'Registration' },
  whatsappGroup: { gu: 'WhatsApp ગ્રૂપ', en: 'WhatsApp Group' },
  whatsappDesc: { gu: 'અમારા WhatsApp ગ્રૂપમાં જોડાઓ અને લાઈવ અપડેટ મેળવો', en: 'Join our WhatsApp group and get live updates' },

  // ═══════════════════════════════════════════════════════
  // NEW KEYS – MEMBER DETAILS, RESULTS, WINNERS, HOMEPAGE
  // ═══════════════════════════════════════════════════════

  // ── Member Details ──
  memberDetails: { gu: 'સભ્ય વિગતો', en: 'Member Details' },
  totalDraws: { gu: 'કુલ ગીફ્ટ રાઉન્ડ', en: 'Total Gift Rounds' },
  paid: { gu: 'ચૂકવેલ', en: 'Paid' },
  pending: { gu: 'બાકી', en: 'Pending' },
  wins: { gu: 'જીત', en: 'Wins' },
  drawPaymentStatus: { gu: 'ગીફ્ટ રાઉન્ડ પેમેન્ટ સ્ટેટસ', en: 'Gift Round Payment Status' },
  amount: { gu: 'રકમ', en: 'Amount' },
  status: { gu: 'સ્થિતિ', en: 'Status' },
  markedBy: { gu: 'નોંધાવનાર', en: 'Marked By' },
  view: { gu: 'જુઓ', en: 'VIEW' },
  close: { gu: 'બંધ કરો', en: 'Close' },
  winningPrizes: { gu: 'જીતેલા પુરસ્કાર', en: 'Winning Prizes' },
  prizesWon: { gu: 'પુરસ્કાર જીત્યા', en: 'prizes won' },
  draw: { gu: 'ગીફ્ટ રાઉન્ડ', en: 'Gift Round' },
  failed: { gu: 'નિષ્ફળ', en: 'Failed' },
  noMemberFound: { gu: 'આ મોબાઈલ નંબર સાથે કોઈ સભ્ય મળ્યો નથી', en: 'No member found with this mobile number' },
  checkMobile: { gu: 'કૃપા કરીને યોગ્ય મોબાઈલ નંબર દાખલ કરો.', en: 'Please check the mobile number.' },
  goBack: { gu: 'પાછા જાઓ', en: 'Go Back' },
  memberInfo: { gu: 'સભ્ય માહિતી', en: 'Member Info' },

  // ── Results ──
  resultsBadge: { gu: 'પરિણામ', en: 'RESULTS' },
  resultsSub: { gu: 'તમારું રિઝલ્ટ તપાસો અથવા સભ્ય માહિતી જુઓ', en: 'Check your result or view member info' },
  checkResult: { gu: 'રિઝલ્ટ તપાસો', en: 'Check Result' },
  offerLabel: { gu: 'ઓફર', en: 'Offer' },
  selectOffer: { gu: 'ઓફર પસંદ કરો...', en: 'Select offer...' },
  roundLabel: { gu: 'રાઉન્ડ', en: 'Round' },
  noRounds: { gu: 'રાઉન્ડ નથી', en: 'No rounds' },
  searching: { gu: 'શોધી રહ્યા છે...', en: 'Searching...' },
  searchMember: { gu: 'સભ્ય શોધો', en: 'Search Member' },
  selectOfferRound: { gu: 'કૃપા કરી ઓફર અને રાઉન્ડ પસંદ કરો', en: 'Please select offer and round' },
  drawNotDeclared: { gu: 'આ રાઉન્ડ માટે હજુ ગીફ્ટ રાઉન્ડ જાહેર થયો નથી', en: 'Gift Round not declared for this round yet' },
  noWinnersDeclared: { gu: 'રાઉન્ડ {round} માટે હજુ વિજેતા જાહેર થયા નથી', en: 'No winners declared yet for Round {round}' },
  failedToLoad: { gu: 'ડેટા લોડ કરવામાં ભૂલ', en: 'Failed to load results' },

  // ── Winners ──
  back: { gu: 'પાછા', en: 'Back' },
  round: { gu: 'રાઉન્ડ', en: 'Round' },
  winners: { gu: 'વિજેતા', en: 'winners' },
  searchTicketPlaceholder: { gu: 'ટિકિટ નંબર શોધો...', en: 'Search by ticket number...' },
  searchTicketAria: { gu: 'ટિકિટ નંબર શોધો', en: 'Search ticket number' },
  noResultsFound: { gu: 'કોઈ પરિણામ મળ્યું નથી', en: 'No results found' },
  rank: { gu: 'ક્રમ', en: 'Rank' },
  ticketNo: { gu: 'ટિકિટ નંબર', en: 'Ticket No.' },
  prize: { gu: 'ઇનામ', en: 'Prize' },
  of: { gu: 'માંથી', en: 'of' },
  noDataAvailable: { gu: 'કોઈ ડેટા ઉપલબ્ધ નથી', en: 'No data available' },

  // ── Homepage (Stats & Testimonials) ──
  ourNumbers: { gu: 'અમારા આંકડા', en: 'OUR NUMBERS' },
  ourAchievements: { gu: 'આપણી સિદ્ધિઓ', en: 'Our Achievements' },
  achievementsDesc: { gu: '45 ભાગની સફળ યાત્રામાં હજારો પરિવારોના સ્વપ્ન સાકાર થયા', en: 'Across 45 successful parts, thousands of families saw their dreams come true' },
  winnersSay: { gu: 'વિજેતાઓના અનુભવ', en: 'WINNERS SAY' },
  winnerStories: { gu: 'વિજેતાઓના અનુભવ', en: 'Winner Stories' },
  winnerStoriesDesc: { gu: 'સ્વપ્ન જોવાવાળા, ભાગ લેવાવાળા, અને ઇનામ જીતવાવાળા — તેઓ શું કહે છે', en: 'Those who dared to dream, participated, and won — hear what they say' },
  // openingHours: { gu: '07:30 AM – 11:30 PM દૈનિક', en: '07:30 AM – 11:30 PM Daily' },
};

interface LangContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (key: string) => string;
}

const LangContext = createContext<LangContextType>({
  lang: 'gu',
  setLang: () => { },
  t: (key: string) => key,
});

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Language>('gu');

  const t = (key: string, params?: Record<string, string | number>) => {
    let result = translations[key]?.[lang] || key;
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        result = result.replace(`{${k}}`, String(v));
      });
    }
    return result;
  };

  return (
    <LangContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LangContext.Provider>
  );
}

export function useLang() {
  return useContext(LangContext);
}