import slotflowImg from '../assets/project-slotflow.png';
import ledgerpulseImg from '../assets/project-ledgerpulse.png';
import propvaultImg from '../assets/project-propvault.png';
import shipfastImg from '../assets/project-shipfast.png';
import cartcraftImg from '../assets/project-cartcraft.png';
import vyaparsplitImg from '../assets/project-vyaparsplit.jpeg';
import coachdeskImg from '../assets/project-coachdesk.jpeg';

export const projects = [
  {
    name: 'SlotFlow',
    description: 'A SaaS appointment booking and deposit checkout platform combining a customer booking flow, instant .ics receipts, and an admin schedule dashboard.',
    image: slotflowImg,
    tech: ['React.js', 'Vite', 'Tailwind CSS', 'React Router', 'Firebase'],
    live: 'https://slot-flow-website.vercel.app/',
    github: 'https://github.com/MdKaif-0007/slot-flow-website',
    category: 'React.js'
  },
  {
    name: 'LedgerPulse',
    description: 'A Stripe-inspired financial and GST invoicing workspace with live A4 invoice previews, cashflow charts, overdue reminders, and accountant CSV exports.',
    image: ledgerpulseImg,
    tech: ['React.js', 'Tailwind CSS', 'Recharts', 'react-to-print'],
    live: 'https://ledgerpulse-dashboard-phi.vercel.app/',
    github: 'https://github.com/MdKaif-0007/ledgerpulse-dashboard',
    category: 'React.js'
  },
  {
    name: 'PropVault',
    description: 'A real estate discovery and lead-generation platform with instant URL-synced filters, map pins, EMI/rental ROI calculators, and a broker lead inbox.',
    image: propvaultImg,
    tech: ['React.js', 'Tailwind CSS', 'React Router', 'React Leaflet'],
    live: 'https://prop-vault-website.vercel.app/',
    github: 'https://github.com/MdKaif-0007/prop-vault-website',
    category: 'React.js'
  },
  {
    name: 'ShipFast B2B',
    description: 'A high-converting productized agency website featuring an interactive ROI calculator, INR/USD pricing switcher, case study teardowns, and multi-step lead flow.',
    image: shipfastImg,
    tech: ['React.js', 'Vite', 'Tailwind CSS', 'Framer Motion'],
    live: 'https://shipfast-b2b-website.vercel.app/',
    github: 'https://github.com/MdKaif-0007/shipfast-b2b-website',
    category: 'React.js'
  },
  {
    name: 'CartCraft',
    description: 'A multi-category D2C storefront across bags, bottles, purses, watches, clothes, and shoes with variant swatches, PIN delivery checks, and a slide-over cart drawer.',
    image: cartcraftImg,
    tech: ['React.js', 'Vite', 'Tailwind CSS', 'React Router'],
    live: 'https://cart-craft-website.vercel.app/',
    github: 'https://github.com/MdKaif-0007/cart-craft-website',
    category: 'React.js'
  },
  {
    name: 'VyaparSplit',
    description: 'An offline-first React Native khata and expense-splitting mobile app with a calculator keypad, UPI reminder cards, PDF statements, and gesture actions.',
    image: vyaparsplitImg,
    tech: ['React Native', 'Expo', 'NativeWind', 'Zustand', 'MMKV'],
    live: 'https://expo.dev/accounts/md-kaif/projects/vyaparsplit/builds/3a91ccfa-c395-41a5-9bb3-3afc4d9bc7fa',
    github: 'https://github.com/MdKaif-0007/vyaparsplit-app',
    category: 'React Native'
  },
  {
    name: 'CoachDesk',
    description: 'An offline-first React Native coaching institute and home tutor manager with 2-tap attendance, UPI QR fee ledgers, WhatsApp parent alerts, MCQ scorecards, and PDF receipts.',
    image: coachdeskImg,
    tech: ['React Native', 'Expo', 'NativeWind', 'Zustand', 'TanStack Query'],
    live: 'https://expo.dev/accounts/md-kaif/projects/coachdesk-institute-app/builds/c43a849f-3687-48d6-bd5f-817c65a1d682',
    github: 'https://github.com/MdKaif-0007/institute-app',
    category: 'React Native'
  },
];