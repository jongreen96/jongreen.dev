export const samples = [
  {
    id: "gate-end",
    title: "Independent garage",
    name: "Gate End Motor Works",
    description: "A neighbourhood workshop for MOTs, servicing and repairs in Hillsborough.",
    visitorGoal: "Find the right service, understand the cost and request a workshop slot.",
    features: "A twelve-service price guide, workshop team and job book, and a booking walkthrough.",
    build: "The booking form carries your chosen service through to a local preview receipt.",
  },
  {
    id: "half-eight",
    title: "Neighbourhood coffee shop",
    name: "Half Eight",
    description: "A little Sheffield coffee house with a pastry counter and an all-day kitchen.",
    visitorGoal: "See what’s on the counter, check the prices and plan a visit.",
    features: "Coffee, food and tea menus, weekly bakes, a café story page and a guide to visiting.",
    build: "The menu switches in place. Opening information follows the café’s Sheffield time zone.",
  },
  {
    id: "fallow-form",
    title: "Handmade ceramics shop",
    name: "Fallow Form",
    description: "Small-batch stoneware, sold directly from a Derbyshire pottery studio.",
    visitorGoal: "Look closely at a piece, find its size and glaze, and put together an order.",
    features: "A 40-piece collection, the potters’ studio, an editable basket and a checkout preview.",
    build: "Product quantities and the order summary live in browser memory and reset on refresh.",
  },
  {
    id: "folio-supply",
    title: "Inventory management",
    name: "Folio Supply",
    description: "A paper merchant’s stockroom, from the morning overview to the receiving bench.",
    visitorGoal: "Spot low stock, locate an item and receive a supplier delivery.",
    features: "An operations dashboard, 24 searchable paper stocks, supplier delivery notes and a movement ledger.",
    build: "Receiving an order or adjusting a count updates the dashboard, stock and activity together. Refresh restores the sample records.",
  },
] as const;

export type Sample = (typeof samples)[number];

export function previewImage(sample: Sample) {
  return `/images/sample-previews/${sample.id}.webp`;
}
