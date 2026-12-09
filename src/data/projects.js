import slotflowImg from '../assets/project-slotflow.png';
import ledgerpulseImg from '../assets/project-ledgerpulse.png';
import propvaultImg from '../assets/project-propvault.png';
import shipfastImg from '../assets/project-shipfast.png';
import cartcraftImg from '../assets/project-cartcraft.png';
import vyaparsplitImg from '../assets/project-vyaparsplit.jpeg';

export const projects = [
  {
    name: 'SlotFlow',
    description: 'A SaaS appointment booking and deposit checkout platform combining a customer booking flow, instant .ics receipts, and an admin schedule dashboard.',
    image: slotflowImg,
    tech: ['React.js', 'Vite', 'Tailwind CSS', 'React Router', 'Firebase'],
    live: 'https://slotflow-demo.vercel.app',
    github: 'https://github.com/mdkaif/slotflow',
    category: 'React.js'
  },
  {
    name: 'LedgerPulse',
    description: 'A Stripe-inspired financial and GST invoicing workspace with live A4 invoice previews, cashflow charts, overdue reminders, and accountant CSV exports.',
    image: ledgerpulseImg,
    tech: ['React.js', 'Tailwind CSS', 'Recharts', 'react-to-print'],
    live: 'https://ledgerpulse-demo.vercel.app',
    github: 'https://github.com/mdkaif/ledgerpulse',
    category: 'React.js'
  },
  {
    name: 'PropVault',
    description: 'A real estate discovery and lead-generation platform with instant URL-synced filters, map pins, EMI/rental ROI calculators, and a broker lead inbox.',
    image: propvaultImg,
    tech: ['React.js', 'Tailwind CSS', 'React Router', 'React Leaflet'],
    live: 'https://propvault-demo.vercel.app',
    github: 'https://github.com/mdkaif/propvault',
    category: 'React.js'
  },
  {
    name: 'ShipFast B2B',
    description: 'A high-converting productized agency website featuring an interactive ROI calculator, INR/USD pricing switcher, case study teardowns, and multi-step lead flow.',
    image: shipfastImg,
    tech: ['React.js', 'Vite', 'Tailwind CSS', 'Framer Motion'],
    live: 'https://shipfastb2b-demo.vercel.app',
    github: 'https://github.com/mdkaif/shipfast-b2b',
    category: 'React.js'
  },
  {
    name: 'CartCraft',
    description: 'A multi-category D2C storefront across bags, bottles, purses, watches, clothes, and shoes with variant swatches, PIN delivery checks, and a slide-over cart drawer.',
    image: cartcraftImg,
    tech: ['React.js', 'Vite', 'Tailwind CSS', 'React Router'],
    live: 'https://cartcraft-demo.vercel.app',
    github: 'https://github.com/mdkaif/cartcraft',
    category: 'React.js'
  },
  {
    name: 'VyaparSplit',
    description: 'An offline-first React Native khata and expense-splitting mobile app with a calculator keypad, UPI reminder cards, PDF statements, and gesture actions.',
    image: vyaparsplitImg,
    tech: ['React Native', 'Expo', 'NativeWind', 'Zustand', 'MMKV'],
    live: 'https://expo.dev/@mdkaif/vyaparsplit',
    github: 'https://github.com/mdkaif/vyaparsplit',
    category: 'React Native'
  },
];