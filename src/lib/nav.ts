export type NavItem = { href: string; label: string; children?: NavItem[] };

export const primaryNav: NavItem[] = [
  { href: '/services', label: 'Services' },
  { href: '/guides', label: 'Guides' },
  { href: '/tin-finder', label: 'TIN Finder' },
  { href: '/tax-calculator', label: 'Tax Calculator' },
  { href: '/how-it-works', label: 'How it works' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
];
export const companyNav = [
  { href: '/how-it-works', label: 'How it works' },
  { href: '/tax-calculator', label: 'Income tax calculator' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
];
export const legalNav = [
  { href: '/privacy', label: 'Privacy policy' },
  { href: '/terms', label: 'Terms of use' },
  { href: '/tool-disclaimer', label: 'Tool disclaimer' },
];
