export const navigation = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services/" },
  { label: "Trades", href: "/#trades" },
  { label: "Samples", href: "/#deliverables" },
  { label: "About", href: "/about/" },
  { label: "Contact", href: "/contact/" },
] as const;

export const serviceDropdownItems = [
  {
    label: "Construction Bid Estimating",
    description: "Complete CSI-organized labor, material & equipment bids",
    href: "/services/construction-bid-estimating-services/",
  },
  {
    label: "Quantity & Material Takeoffs",
    description: "Measured Excel quantities with color-coded plan markups",
    href: "/services/#quantity-material-takeoffs",
  },
  {
    label: "Construction Cost Estimating",
    description: "Design-stage budgets & side-by-side option pricing",
    href: "/services/#construction-cost-estimating",
  },
  {
    label: "Preliminary & Conceptual Estimates",
    description: "Early budgets from sketches or schematic drawings",
    href: "/services/#preliminary-conceptual-estimates",
  },
  {
    label: "Bid Management Support",
    description: "Sub quote leveling, scope gap checks & bid organization",
    href: "/services/#bid-management-support",
  },
  {
    label: "MEP Estimating",
    description: "Coordinated mechanical, electrical, plumbing & fire",
    href: "/services/#mep-estimating",
  },
] as const;
