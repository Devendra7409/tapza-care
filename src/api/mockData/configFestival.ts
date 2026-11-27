import type { LayoutConfig } from '@/config/types';

/**
 * Festival (Diwali) layout config.
 *
 * Switching to this changes colours, banner, section ORDER and items with no
 * code change:
 *  - warm maroon / gold palette,
 *  - offer strip promoted to the top band,
 *  - an image-backed hero (demonstrates the `image` background kind),
 *  - festival pricing and a Diwali health-camp service grid.
 *
 * Background stays light-ish so contrast remains readable (accessibility).
 */
export const configFestival: LayoutConfig = {
  version: 7,
  theme: {
    primary: '#B3261E',
    secondary: '#D2691E',
    background: '#FFF7EC',
    surface: '#FFFFFF',
    textPrimary: '#3A1A0B',
    textSecondary: '#8A5A3B',
    accent: '#E8A200',
    festival: {
      name: 'Diwali',
      greeting: 'Shubh Deepavali, Priya 🪔',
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
      id: 'offer',
      type: 'offer_strip',
      background: { kind: 'gradient', value: '#B3261E,#E8A200' },
      items: [
        {
          message: 'Diwali offer — flat 25% off all home health check-ups 🪔',
          emoji: '🎆',
        },
      ],
    },
    {
      id: 'hero',
      type: 'hero_banner',
      background: {
        kind: 'image',
        value:
          'https://images.unsplash.com/photo-1605021154693-7a5c2c6ca3d2?auto=format&fit=crop&w=1080&q=70',
      },
      title: 'Shubh Deepavali',
      items: [
        {
          greeting: 'Shubh Deepavali, Priya 🪔',
          subtitle: 'Keep your family healthy this festive season',
          ctaLabel: 'Book a festive check-up',
        },
      ],
    },
    {
      id: 'categories',
      type: 'category_chips',
      background: { kind: 'color', value: '#FFF7EC' },
      title: 'Festive care',
      items: [
        { id: 'consult', label: 'Consult', icon: 'stethoscope' },
        { id: 'camp', label: 'Health camp', icon: 'tent' },
        { id: 'lab', label: 'Lab tests', icon: 'flask' },
        { id: 'pharmacy', label: 'Pharmacy', icon: 'pill' },
        { id: 'eye', label: 'Eye care', icon: 'eye' },
        { id: 'vaccines', label: 'Vaccines', icon: 'syringe' },
      ],
    },
    {
      id: 'services',
      type: 'service_grid',
      background: { kind: 'gradient', value: '#FFF7EC,#FFE9C7' },
      title: 'Diwali health camp',
      items: [
        {
          id: 'svc-full',
          name: 'Full body check-up',
          imageUrl: 'https://picsum.photos/seed/tapza-fullbody/400/300',
          priceInr: 1499,
          badge: '25% OFF',
        },
        {
          id: 'svc-heart',
          name: 'Heart screening',
          imageUrl: 'https://picsum.photos/seed/tapza-heart/400/300',
          priceInr: 999,
          badge: '25% OFF',
        },
        {
          id: 'svc-eye',
          name: 'Eye check-up camp',
          imageUrl: 'https://picsum.photos/seed/tapza-eye/400/300',
          priceInr: 299,
          badge: 'Festive',
        },
        {
          id: 'svc-dental',
          name: 'Dental cleaning',
          imageUrl: 'https://picsum.photos/seed/tapza-dental/400/300',
          priceInr: 699,
          badge: '25% OFF',
        },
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
      id: 'doctors',
      type: 'doctor_carousel',
      background: { kind: 'color', value: '#FFF7EC' },
      title: 'Doctors available this Diwali',
      items: [
        {
          id: 'doc-2',
          name: 'Dr. Rajesh Varma',
          specialty: 'Pediatrician',
          photoUrl: 'https://i.pravatar.cc/240?img=12',
          nextSlotLabel: 'Today, 6:00 PM',
          feeInr: 550,
        },
        {
          id: 'doc-1',
          name: 'Dr. Ananya Reddy',
          specialty: 'General Physician',
          photoUrl: 'https://i.pravatar.cc/240?img=47',
          nextSlotLabel: 'Tomorrow, 9:30 AM',
          feeInr: 400,
        },
        {
          id: 'doc-4',
          name: 'Dr. Imran Khan',
          specialty: 'Cardiologist',
          photoUrl: 'https://i.pravatar.cc/240?img=33',
          nextSlotLabel: 'Today, 8:00 PM',
          feeInr: 800,
        },
      ],
    },
  ],
};
