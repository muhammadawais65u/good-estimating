export const navigation = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services/" },
  { label: "Trades", href: "/trades/" },
  { label: "Samples", href: "/#deliverables" },
  { label: "About", href: "/about/" },
  { label: "Contact", href: "/contact/" },
] as const;

export type ServiceIconKey =
  | "bid"
  | "takeoff"
  | "cost"
  | "preliminary"
  | "management"
  | "mep";

export const serviceDropdownItems: readonly {
  label: string;
  description: string;
  icon: ServiceIconKey;
  href: string;
}[] = [
  {
    label: "Construction Bid Estimating",
    description: "Complete CSI-organized labor, material & equipment bids",
    icon: "bid",
    href: "/services/construction-bid-estimating-services/",
  },
  {
    label: "Quantity & Material Takeoffs",
    description: "Measured Excel quantities with color-coded plan markups",
    icon: "takeoff",
    href: "/services/#quantity-material-takeoffs",
  },
  {
    label: "Construction Cost Estimating",
    description: "Design-stage budgets & side-by-side option pricing",
    icon: "cost",
    href: "/services/#construction-cost-estimating",
  },
  {
    label: "Preliminary & Conceptual",
    description: "Early budgets from sketches or schematic drawings",
    icon: "preliminary",
    href: "/services/#preliminary-conceptual-estimates",
  },
  {
    label: "Bid Management Support",
    description: "Sub quote leveling, scope gap checks & bid organization",
    icon: "management",
    href: "/services/#bid-management-support",
  },
  {
    label: "MEP Estimating",
    description: "Coordinated mechanical, electrical, plumbing & fire",
    icon: "mep",
    href: "/services/#mep-estimating",
  },
];

export type TradeIconKey =
  | "sitework"
  | "concrete"
  | "masonry"
  | "metals"
  | "wood"
  | "roofing"
  | "glazing"
  | "drywall"
  | "fire"
  | "plumbing"
  | "hvac"
  | "electrical";

export const tradeDropdownItems: readonly {
  division: string;
  label: string;
  icon: TradeIconKey;
  href: string;
}[] = [
  {
    division: "Div 31–33",
    label: "Sitework & Earthwork",
    icon: "sitework",
    href: "/trades/#sitework-earthwork",
  },
  {
    division: "Div 03",
    label: "Concrete",
    icon: "concrete",
    href: "/services/concrete-estimating-services/",
  },
  {
    division: "Div 04",
    label: "Masonry",
    icon: "masonry",
    href: "/trades/#masonry",
  },
  {
    division: "Div 05",
    label: "Metals",
    icon: "metals",
    href: "/trades/#metals",
  },
  {
    division: "Div 06",
    label: "Wood & Framing",
    icon: "wood",
    href: "/trades/#wood-framing-millwork",
  },
  {
    division: "Div 07",
    label: "Roofing & Waterproofing",
    icon: "roofing",
    href: "/trades/#roofing-insulation-waterproofing",
  },
  {
    division: "Div 08",
    label: "Doors & Glazing",
    icon: "glazing",
    href: "/trades/#doors-windows-glazing",
  },
  {
    division: "Div 09",
    label: "Drywall & Finishes",
    icon: "drywall",
    href: "/trades/#drywall-finishes",
  },
  {
    division: "Div 21",
    label: "Fire Sprinklers",
    icon: "fire",
    href: "/trades/#fire-sprinklers",
  },
  {
    division: "Div 22",
    label: "Plumbing",
    icon: "plumbing",
    href: "/trades/#plumbing",
  },
  {
    division: "Div 23",
    label: "HVAC & Mechanical",
    icon: "hvac",
    href: "/mechanical-estimating-services/",
  },
  {
    division: "Div 26–28",
    label: "Electrical & Low Volt",
    icon: "electrical",
    href: "/trades/#electrical-low-voltage",
  },
];
