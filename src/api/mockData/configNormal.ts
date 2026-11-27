import type { LayoutConfig } from '@/config/types';

/**
 * Normal-day layout config.
 *
 * Calm, trustworthy teal palette. Light background -> `isDark` resolves false.
 * Section order reads as distinct bands: hero -> categories -> quick actions
 * -> services -> doctors -> offer.
 */
export const configNormal: LayoutConfig = {
  version: 7,
  theme: {
    primary: '#0F7A6B',
    secondary: '#12A594',
    background: '#F5F8F7',
    surface: '#FFFFFF',
    textPrimary: '#0B1A17',
    textSecondary: '#5C6B67',
    accent: '#F4A72C',
    festival: {
      name: 'Diwali',
      greeting: 'Shubh Deepavali',
      bannerImageUrl:
        'https://images.unsplash.com/photo-1605021154693-7a5c2c6ca3d2?auto=format&fit=crop&w=1080&q=70',
    },
  },
  tabs: [
    { id: 'home', label: 'Home', icon: 'home', screen: 'home' },
    { id: 'bookings', label: 'Bookings', icon: 'calendar', screen: 'bookings' },
    {
      id: 'prescriptions',
      label: 'Prescriptions',
      icon: 'file-text',
      screen: 'prescriptions',
    },
    { id: 'profile', label: 'Profile', icon: 'user', screen: 'profile' },
  ],
  sections: [
    {
      id: 'hero',
      type: 'hero_banner',
      background: { kind: 'gradient', value: '#0F7A6B,#12A594' },
      title: 'Namaste',
      items: [
        {
          greeting: 'Namaste, Priya',
          subtitle: 'How can we care for your family today?',
          ctaLabel: 'Book a consult',
        },
      ],
    },
    {
      id: 'categories',
      type: 'category_chips',
      background: { kind: 'color', value: '#F5F8F7' },
      title: 'What do you need?',
      items: [
        { id: 'consult', label: 'Consult', icon: 'stethoscope' },
        { id: 'lab', label: 'Lab tests', icon: 'flask' },
        { id: 'pharmacy', label: 'Pharmacy', icon: 'pill' },
        { id: 'vaccines', label: 'Vaccines', icon: 'syringe' },
        { id: 'dental', label: 'Dental', icon: 'tooth' },
        { id: 'eye', label: 'Eye care', icon: 'eye' },
      ],
    },
    {
      id: 'quick',
      type: 'quick_actions',
      background: { kind: 'color', value: '#FFFFFF' },
      title: 'Quick actions',
      items: [
        { id: 'book', label: 'Book', icon: 'calendar-plus', screen: 'bookings' },
        {
          id: 'rx',
          label: 'Prescriptions',
          icon: 'file-text',
          screen: 'prescriptions',
        },
        { id: 'reminders', label: 'Reminders', icon: 'bell', screen: 'prescriptions' },
        { id: 'family', label: 'Family', icon: 'users', screen: 'profile' },
      ],
    },
    {
      id: 'services',
      type: 'service_grid',
      background: { kind: 'color', value: '#F5F8F7' },
      title: 'Care at home',
      items: [
        {
          id: 'svc-bp',
          name: 'BP & sugar check',
          imageUrl: 'https://picsum.photos/seed/tapza-bp/400/300',
          priceInr: 199,
          badge: 'Popular',
        },
        {
          id: 'svc-blood',
          name: 'Blood test (home)',
          imageUrl: 'https://picsum.photos/seed/tapza-blood/400/300',
          priceInr: 349,
        },
        {
          id: 'svc-physio',
          name: 'Physiotherapy visit',
          imageUrl: 'https://picsum.photos/seed/tapza-physio/400/300',
          priceInr: 499,
        },
        {
          id: 'svc-nurse',
          name: 'Nursing care',
          imageUrl: 'https://picsum.photos/seed/tapza-nurse/400/300',
          priceInr: 599,
          badge: 'New',
        },
      ],
    },
    {
      id: 'doctors',
      type: 'doctor_carousel',
      background: { kind: 'color', value: '#FFFFFF' },
      title: 'Top doctors near you',
      items: [
        {
          id: 'doc-1',
          name: 'Dr. Ananya Reddy',
          specialty: 'General Physician',
          photoUrl: 'https://i.pravatar.cc/240?img=47',
          nextSlotLabel: 'Today, 5:30 PM',
          feeInr: 400,
        },
        {
          id: 'doc-2',
          name: 'Dr. Rajesh Varma',
          specialty: 'Pediatrician',
          photoUrl: 'https://i.pravatar.cc/240?img=12',
          nextSlotLabel: 'Tomorrow, 10:00 AM',
          feeInr: 550,
        },
        {
          id: 'doc-3',
          name: 'Dr. Sunita Rao',
          specialty: 'Dermatologist',
          photoUrl: 'https://i.pravatar.cc/240?img=45',
          nextSlotLabel: 'Today, 7:00 PM',
          feeInr: 600,
        },
      ],
    },
    {
      id: 'offer',
      type: 'offer_strip',
      background: { kind: 'gradient', value: '#F4A72C,#F6C25A' },
      items: [
        {
          message: 'Free home sample pickup on lab tests above ₹500',
          emoji: '🩺',
        },
      ],
    },
    {
      // Unknown type — must render nothing and never crash. Kept in the normal
      // config on purpose as a live resilience check.
      id: 'experimental-widget',
      type: 'insurance_calculator_v2',
      background: { kind: 'color', value: '#FFFFFF' },
      items: [],
    },
  ],
};
