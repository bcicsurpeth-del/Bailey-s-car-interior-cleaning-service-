export type CarCategory =
  | 'City Car'
  | 'Hatchback'
  | 'Saloon'
  | 'Estate'
  | 'Coupe / Sports'
  | 'Convertible'
  | 'Crossover'
  | 'SUV'
  | '5-Seater MPV'
  | '7-Seater / 6+ Seats'
  | 'Pickup'
  | 'Commercial Van';

export interface CarModelInfo {
  name: string;
  category: CarCategory;
  description: string;
  seats: number;
  cleanable: boolean;
  cleanableBadge:
    | 'Yes, 100%!'
    | 'Not Suitable'
    | 'Not Suitable (Max 5 Seats)';
  verdictTitle: string;
  verdictExplanation: string;
  recommendedService: '120' | '180' | 'none';
  recommendedLabel: string;
  cleaningTips: string[];
}

export interface CarBrandInfo {
  id: string;
  name: string;
  popularInUk: boolean;
  country: string;
  models: CarModelInfo[];
}

function okCar(
  brandLabel: string,
  name: string,
  category: CarCategory,
  seats: number,
  description: string,
  recommendedService: '120' | '180',
  cleaningTips: string[],
  customExplanation?: string
): CarModelInfo {
  const recLabel =
    recommendedService === '120'
      ? '120 Mins (£10) is great — 180 Mins (£15) if seats are stained'
      : '180 Mins (£15) Full Deep Clean Recommended';

  const defaultExplanation =
    recommendedService === '120'
      ? `Compact ${seats}-seater ${category.toLowerCase()}! 120 mins (£10) easily gives a spotless wipe and vacuum, or choose 180 mins (£15) to use the electric seat stain extractor.`
      : `Great ${seats}-seater ${category.toLowerCase()}! 180 mins (£15) gives Bailey plenty of time to deeply vacuum all carpets, use the soft brush on tight gaps, and extract stains from seats and mats.`;

  return {
    name,
    category,
    description,
    seats,
    cleanable: true,
    cleanableBadge: 'Yes, 100%!',
    verdictTitle: `Yes! Bailey can clean your ${brandLabel} ${name}!`,
    verdictExplanation: customExplanation ?? defaultExplanation,
    recommendedService,
    recommendedLabel: recLabel,
    cleaningTips,
  };
}

function overFiveSeats(
  brandLabel: string,
  name: string,
  seats: number,
  description: string
): CarModelInfo {
  return {
    name,
    category: '7-Seater / 6+ Seats',
    description,
    seats,
    cleanable: false,
    cleanableBadge: 'Not Suitable (Max 5 Seats)',
    verdictTitle: `Sorry, Bailey does NOT clean cars with more than 5 seats!`,
    verdictExplanation: `The ${brandLabel} ${name} has ${seats} seats. Bailey strictly cleans vehicles with up to 5 seats only—cars with 6, 7, or more seats have too many rows to finish inside his domestic holiday time slots.`,
    recommendedService: 'none',
    recommendedLabel: 'Strictly 5 seats or fewer only',
    cleaningTips: [
      'Bailey only accepts cars with 5 seats or fewer',
      '6, 7, 8, and 9-seater vehicles cannot be booked',
    ],
  };
}

function commercialVan(
  name: string,
  seats: number,
  description: string,
  verdictTitle: string,
  verdictExplanation: string
): CarModelInfo {
  return {
    name,
    category: 'Commercial Van',
    description,
    seats,
    cleanable: false,
    cleanableBadge: 'Not Suitable',
    verdictTitle,
    verdictExplanation,
    recommendedService: 'none',
    recommendedLabel: 'Domestic passenger cars (max 5 seats) only',
    cleaningTips: ['Only domestic passenger cars with up to 5 seats are eligible'],
  };
}

export const CAR_BRANDS: readonly CarBrandInfo[] = [
  {
    id: "abarth",
    name: "Abarth",
    popularInUk: true,
    country: "Italy",
    models: [
      okCar(
        "Abarth",
        "500 / 595 / 695",
        "City Car",
        4,
        "Hot-hatch Italian pocket rocket based on the Fiat 500 with sport bucket seats.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Abarth",
        "500e (Electric)",
        "City Car",
        4,
        "All-electric hot hatchback with sports interior and digital cockpit.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Abarth",
        "124 Spider",
        "Convertible",
        2,
        "Two-seater rear-wheel-drive sports roadster.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Abarth",
        "600e (Electric Crossover)",
        "Crossover",
        5,
        "High-performance electric 5-door crossover with sculpted sports seats.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Abarth",
        "Punto Evo / Grande Punto",
        "Hatchback",
        5,
        "Sporty 5-seater Italian supermini with bolstered fabric seats.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "acura",
    name: "Acura",
    popularInUk: false,
    country: "Japan / USA",
    models: [
      okCar(
        "Acura",
        "Integra / Type S",
        "Hatchback",
        5,
        "Premium 5-door sports liftback with modern dashboard and suede/leather seats.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Acura",
        "TLX / Type S",
        "Saloon",
        5,
        "Executive luxury sports saloon with spacious footwells.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Acura",
        "RDX",
        "SUV",
        5,
        "Compact premium 5-seater SUV.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Acura",
        "MDX (7-Seater)",
        7,
        "3-row luxury SUV with 7 seats."
      ),
      okCar(
        "Acura",
        "NSX (Gen 1 & Gen 2)",
        "Coupe / Sports",
        2,
        "Legendary mid-engine 2-seater supercar.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Acura",
        "ZDX (Electric SUV)",
        "SUV",
        5,
        "All-electric 5-seater luxury performance SUV.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "alfa-romeo",
    name: "Alfa Romeo",
    popularInUk: true,
    country: "Italy",
    models: [
      okCar(
        "Alfa Romeo",
        "MiTo",
        "Hatchback",
        4,
        "Compact 3-door Italian hatchback with carbon-weave dash texture.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Alfa Romeo",
        "Giulietta",
        "Hatchback",
        5,
        "5-door family hatchback with iconic Alfa styling and ribbed seats.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Alfa Romeo",
        "Giulia / Quadrifoglio",
        "Saloon",
        5,
        "Executive rear-wheel-drive sports saloon with deep leather or fabric seats.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Alfa Romeo",
        "Stelvio / Quadrifoglio",
        "SUV",
        5,
        "Luxury 5-seater performance SUV with elevated driving position.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Alfa Romeo",
        "Tonale",
        "Crossover",
        5,
        "Hybrid compact 5-seater crossover with dual screens and ambient cabin.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Alfa Romeo",
        "Junior / Milano",
        "Crossover",
        5,
        "Urban electric & hybrid 5-seater crossover.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Alfa Romeo",
        "147 / 156 / 159",
        "Saloon",
        5,
        "Classic Italian sports saloons and Sportwagon estates.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Alfa Romeo",
        "Brera / Spider / GTV",
        "Coupe / Sports",
        4,
        "Classic Italian 2+2 sports coupe or convertible.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Alfa Romeo",
        "4C / 8C Competizione",
        "Coupe / Sports",
        2,
        "Carbon-tub lightweight 2-seater mid-engine sports car.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "alpine",
    name: "Alpine",
    popularInUk: true,
    country: "France",
    models: [
      okCar(
        "Alpine",
        "A110 (Pure / Legende / S / R)",
        "Coupe / Sports",
        2,
        "Ultra-lightweight mid-engine 2-seater French sports coupe.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Alpine",
        "A290 (Electric Hot Hatch)",
        "Hatchback",
        5,
        "All-electric hot hatchback with sports interior based on Renault 5.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Alpine",
        "Classic A110 / A310 / GTA",
        "Coupe / Sports",
        2,
        "Historic French rear-engine rally sports car.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "ariel",
    name: "Ariel",
    popularInUk: true,
    country: "UK",
    models: [
      okCar(
        "Ariel",
        "Atom (1 / 2 / 3 / 4)",
        "Coupe / Sports",
        2,
        "Exoskeleton British track car with 2 moulded bucket seats.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Ariel",
        "Nomad / Nomad 2",
        "Coupe / Sports",
        2,
        "All-terrain buggy with waterproof 2-seater cockpit.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "aston-martin",
    name: "Aston Martin",
    popularInUk: true,
    country: "UK",
    models: [
      okCar(
        "Aston Martin",
        "Vantage (V8 / V12)",
        "Coupe / Sports",
        2,
        "Handcrafted British 2-seater luxury sports car.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Aston Martin",
        "DB11 / DB12",
        "Coupe / Sports",
        4,
        "Luxury British grand tourer with hand-stitched leather upholstery.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Aston Martin",
        "DB9 / DBS / Vanquish",
        "Coupe / Sports",
        4,
        "Iconic James Bond GT coupes with exquisite wood, leather, and metal details.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Aston Martin",
        "DBX / DBX707",
        "SUV",
        5,
        "Super-luxury 5-seater British SUV with deep-pile carpets and panoramic roof.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Aston Martin",
        "Rapide / Rapide S",
        "Saloon",
        4,
        "Four-door luxury sports saloon with 4 individual bucket seats.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Aston Martin",
        "DB5 / DB6 / Classic Aston",
        "Coupe / Sports",
        4,
        "Historic 1960s British classic collector car.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Aston Martin",
        "Cygnet",
        "City Car",
        4,
        "Ultra-compact luxury city car with Connolly leather.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Aston Martin",
        "Valkyrie / Valhalla",
        "Coupe / Sports",
        2,
        "Hypercar with Formula 1 inspired two-seater carbon cockpit.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "audi",
    name: "Audi",
    popularInUk: true,
    country: "Germany",
    models: [
      okCar(
        "Audi",
        "A1 / S1",
        "Hatchback",
        5,
        "Premium compact city hatchback with easy-to-clean cabin.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Audi",
        "A3 / S3 / RS3",
        "Hatchback",
        5,
        "Popular premium family hatchback or saloon.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Audi",
        "A4 / S4 / RS4 (Saloon & Avant)",
        "Saloon",
        5,
        "Executive saloon or estate car with large boot and plush seats.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Audi",
        "A5 / S5 / RS5 (Coupe & Sportback)",
        "Coupe / Sports",
        5,
        "Sleek coupe or 5-door Sportback with frameless door windows.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Audi",
        "A6 / S6 / RS6 (Saloon & Avant)",
        "Estate",
        5,
        "Large luxury executive estate or saloon with dual MMI touchscreens.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Audi",
        "A7 / S7 / RS7 Sportback",
        "Saloon",
        5,
        "Luxury grand coupe with wide opening rear hatch.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Audi",
        "A8 / S8",
        "Saloon",
        5,
        "Flagship luxury saloon with executive rear legroom.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Audi",
        "TT / TTS / TT RS",
        "Coupe / Sports",
        4,
        "Iconic 2+2 sports coupe or roadster with turbine air vents.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Audi",
        "R8 (V8 / V10)",
        "Coupe / Sports",
        2,
        "Mid-engine supercar with 2 sports seats and driver cockpit.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Audi",
        "Q2 / SQ2",
        "Crossover",
        5,
        "Compact urban 5-seater crossover with high seating.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Audi",
        "Q3 / RS Q3 (inc. Sportback)",
        "SUV",
        5,
        "Family 5-seater SUV with sliding rear bench.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Audi",
        "Q4 e-tron (SUV & Sportback)",
        "SUV",
        5,
        "All-electric 5-seater SUV with flat floor and futuristic dash.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Audi",
        "Q5 / SQ5 (inc. Sportback)",
        "SUV",
        5,
        "Mid-sized 5-seater luxury SUV.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Audi",
        "Q6 e-tron",
        "SUV",
        5,
        "Next-gen electric 5-seater SUV with curved panoramic OLED screens.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Audi",
        "Q8 / RS Q8 / SQ8",
        "SUV",
        5,
        "Flagship luxury 5-seater coupe SUV.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Audi",
        "e-tron GT / RS e-tron GT",
        "Saloon",
        5,
        "All-electric high-performance grand tourer.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Audi",
        "Q7 / SQ7 (7-Seater)",
        7,
        "Large 7-seater luxury SUV with 3 rows of seats."
      ),
    ],
  },
  {
    id: "austin-morris",
    name: "Austin / Morris / British Leyland",
    popularInUk: true,
    country: "UK",
    models: [
      okCar(
        "Austin / Morris / British Leyland",
        "Classic Mini (Austin / Morris)",
        "City Car",
        4,
        "Original classic 1959-2000 British Mini with central speedo.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Austin / Morris / British Leyland",
        "Morris Minor (Saloon / Traveller / Convertible)",
        "Saloon",
        4,
        "Iconic British postwar classic with vinyl bench seats.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Austin / Morris / British Leyland",
        "Austin Metro",
        "Hatchback",
        5,
        "Classic 1980s British economy hatchback.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Austin / Morris / British Leyland",
        "Austin Allegro",
        "Saloon",
        5,
        "1970s British saloon famed for its quartic steering wheel.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Austin / Morris / British Leyland",
        "Austin Maxi",
        "Hatchback",
        5,
        "Spacious 5-door hatchback with seats that fold into a bed.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Austin / Morris / British Leyland",
        "Austin-Healey 3000 / Sprite",
        "Convertible",
        2,
        "Classic British open-top 2-seater sports roadster.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Austin / Morris / British Leyland",
        "Morris Oxford / Marina",
        "Saloon",
        5,
        "Historic British family saloons.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "bentley",
    name: "Bentley",
    popularInUk: true,
    country: "UK",
    models: [
      okCar(
        "Bentley",
        "Continental GT / GTC",
        "Coupe / Sports",
        4,
        "Handmade British grand tourer with rotating dashboard and quilted leather.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Bentley",
        "Flying Spur",
        "Saloon",
        5,
        "Ultra-luxury executive saloon with lamb’s wool rugs.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Bentley",
        "Bentayga (5-Seater)",
        "SUV",
        5,
        "5-seater luxury super-SUV.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Bentley",
        "Bentayga (7-Seater)",
        7,
        "3-row version of the Bentayga SUV with 7 seats."
      ),
      okCar(
        "Bentley",
        "Arnage / Mulsanne / Turbo R",
        "Saloon",
        5,
        "Classic British luxury saloons with massive wood veneer dashboards.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "bmw",
    name: "BMW",
    popularInUk: true,
    country: "Germany",
    models: [
      okCar(
        "BMW",
        "1 Series (Hatchback)",
        "Hatchback",
        5,
        "Compact 5-seater family hatchback.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "BMW",
        "2 Series Coupe / Gran Coupe",
        "Coupe / Sports",
        4,
        "Sporty 4-door or 2-door compact coupe.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "BMW",
        "2 Series Active Tourer (5-Seater)",
        "5-Seater MPV",
        5,
        "Compact 5-seater family MPV with high roof.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "BMW",
        "2 Series Gran Tourer (7-Seater)",
        7,
        "7-seater compact MPV with 3 rows of seats."
      ),
      okCar(
        "BMW",
        "3 Series (Saloon & Touring)",
        "Saloon",
        5,
        "Famous executive saloon or estate across all generations (E30, E36, E46, E90, F30, G20).",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "BMW",
        "4 Series (Coupe, Gran Coupe, Convertible)",
        "Coupe / Sports",
        5,
        "Sleek sports coupe or 5-door Gran Coupe.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "BMW",
        "5 Series (Saloon & Touring)",
        "Saloon",
        5,
        "Executive saloon or estate car with spacious cabin.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "BMW",
        "6 Series / 6 Series Gran Turismo",
        "Coupe / Sports",
        5,
        "Luxury grand tourer or fastback estate.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "BMW",
        "7 Series / i7",
        "Saloon",
        5,
        "Flagship executive saloon with rear theatre screen.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "BMW",
        "8 Series (Coupe & Gran Coupe)",
        "Coupe / Sports",
        5,
        "Luxury sports coupe with leather-wrapped dash.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "BMW",
        "Z3 / Z4 (Roadster)",
        "Convertible",
        2,
        "Classic 2-seater rear-wheel-drive convertible roadster.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "BMW",
        "i3",
        "City Car",
        4,
        "Eco electric city hatchback with suicide doors and eucalyptus wood dash.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "BMW",
        "i4 / i5 / iX1 / iX2 / iX3",
        "Saloon",
        5,
        "All-electric 5-seater BMW models with modern Curved Display.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "BMW",
        "iX (Electric SUV)",
        "SUV",
        5,
        "Futuristic 5-seater electric SUV with hexagonal steering wheel and crystal controls.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "BMW",
        "X1 / X2",
        "Crossover",
        5,
        "Compact 5-seater family crossover.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "BMW",
        "X3 / X4 (inc. M Models)",
        "SUV",
        5,
        "Mid-sized 5-seater luxury SUV.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "BMW",
        "X5 (5-Seater)",
        "SUV",
        5,
        "Full-sized 5-seater luxury SUV with split tailgate.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "BMW",
        "X5 (7-Seater with 3rd row)",
        7,
        "X5 equipped with optional third-row 7-seater package."
      ),
      okCar(
        "BMW",
        "X6 (Coupe SUV)",
        "SUV",
        5,
        "Sporty coupe-roof 5-seater SUV.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "BMW",
        "X7 (7-Seater)",
        7,
        "Massive luxury 3-row 7-seater SUV."
      ),
      okCar(
        "BMW",
        "XM (High-Performance SUV)",
        "SUV",
        5,
        "High-performance 5-seater M hybrid SUV with sculptural headliner.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "bugatti",
    name: "Bugatti",
    popularInUk: false,
    country: "France",
    models: [
      okCar(
        "Bugatti",
        "Veyron 16.4",
        "Coupe / Sports",
        2,
        "Quad-turbo W16 2-seater hypercar with hand-formed aluminium and leather interior.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Bugatti",
        "Chiron / Divo / Centodieci",
        "Coupe / Sports",
        2,
        "Iconic 2-seater hypercar with central C-bar cabin light.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Bugatti",
        "Tourbillon",
        "Coupe / Sports",
        2,
        "V16 hybrid hypercar with titanium skeleton watch-inspired instrument cluster.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Bugatti",
        "EB110",
        "Coupe / Sports",
        2,
        "1990s quad-turbo 2-seater supercar.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "buick",
    name: "Buick",
    popularInUk: false,
    country: "USA",
    models: [
      okCar(
        "Buick",
        "Regal / Grand National",
        "Saloon",
        5,
        "American classic or modern mid-size saloon.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Buick",
        "Encore / Envision",
        "SUV",
        5,
        "Compact 5-seater American SUV.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Buick",
        "Enclave (7-Seater)",
        7,
        "Full-size 7-passenger American crossover with 3 rows of seats."
      ),
      okCar(
        "Buick",
        "LeSabre / Riviera / Skylark",
        "Saloon",
        5,
        "Classic American cruisers with wide bench or bucket seats.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "byd",
    name: "BYD",
    popularInUk: true,
    country: "China",
    models: [
      okCar(
        "BYD",
        "Dolphin",
        "Hatchback",
        5,
        "Fun all-electric 5-door hatchback with rotating centre touchscreen.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "BYD",
        "Atto 3",
        "Crossover",
        5,
        "Modern electric 5-seater crossover with guitar-string door pockets and gym-inspired air vents.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "BYD",
        "Seal",
        "Saloon",
        5,
        "Electric sports saloon with panoramic glass roof and quilted sports seats.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "BYD",
        "Seal U / Sealion 7",
        "SUV",
        5,
        "Mid-sized 5-seater electric/hybrid family SUV.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "BYD",
        "Tang (7-Seater)",
        7,
        "Large electric 7-seater SUV with 3 seating rows."
      ),
    ],
  },
  {
    id: "cadillac",
    name: "Cadillac",
    popularInUk: false,
    country: "USA",
    models: [
      okCar(
        "Cadillac",
        "CT4 / CT5 (inc. Blackwing)",
        "Saloon",
        5,
        "American performance sports saloon with leather upholstery.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Cadillac",
        "Lyriq / Optiq",
        "SUV",
        5,
        "Luxury electric 5-seater SUV with curved 33-inch LED display.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Cadillac",
        "Escalade (7–8 Seater)",
        7,
        "Huge American luxury SUV with 7 or 8 seats."
      ),
      okCar(
        "Cadillac",
        "Eldorado / DeVille / Fleetwood",
        "Coupe / Sports",
        5,
        "Classic American land yacht cruisers with wide velour or leather bench seats.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "caterham",
    name: "Caterham",
    popularInUk: true,
    country: "UK",
    models: [
      okCar(
        "Caterham",
        "Seven (160 / 270 / 360 / 420 / 620)",
        "Coupe / Sports",
        2,
        "Ultra-minimalist British 2-seater sports car with toggle switches and leather race seats.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Caterham",
        "Project V (Electric Coupe)",
        "Coupe / Sports",
        3,
        "Lightweight electric British sports coupe.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Caterham",
        "21",
        "Convertible",
        2,
        "Rare British lightweight roadster.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "chery-omoda-jaecoo",
    name: "Chery / Omoda / Jaecoo",
    popularInUk: true,
    country: "China",
    models: [
      okCar(
        "Chery / Omoda / Jaecoo",
        "Omoda 5 / Omoda E5",
        "Crossover",
        5,
        "Stylish 5-seater crossover with curved dual screens and leatherette bucket seats.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Chery / Omoda / Jaecoo",
        "Jaecoo 7",
        "SUV",
        5,
        "Rugged 5-seater family SUV with large vertical tablet infotainment.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Chery / Omoda / Jaecoo",
        "Jaecoo 8 (7-Seater)",
        7,
        "Flagship 7-seater SUV with 3 rows of seats."
      ),
      okCar(
        "Chery / Omoda / Jaecoo",
        "Chery Tiggo (5-Seater)",
        "SUV",
        5,
        "Global 5-seater SUV with spacious luggage area.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "chevrolet",
    name: "Chevrolet",
    popularInUk: true,
    country: "USA",
    models: [
      okCar(
        "Chevrolet",
        "Corvette (C1–C8)",
        "Coupe / Sports",
        2,
        "America’s iconic 2-seater sports car across all generations.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Chevrolet",
        "Camaro",
        "Coupe / Sports",
        4,
        "Muscle sports car with deep front bucket seats.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Chevrolet",
        "Spark / Matiz",
        "City Car",
        4,
        "Compact 4-seater city hatchback.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Chevrolet",
        "Aveo / Kalos / Cruze",
        "Hatchback",
        5,
        "Affordable 5-door family hatchback or saloon.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Chevrolet",
        "Trax / Trax EV",
        "Crossover",
        5,
        "Compact 5-seater crossover.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Chevrolet",
        "Captiva (7-Seater)",
        7,
        "Mid-sized 7-seater SUV with 3 rows of seats."
      ),
      overFiveSeats(
        "Chevrolet",
        "Tahoe / Suburban (7–8 Seater)",
        8,
        "Massive full-size American SUV with 7 to 8 seats."
      ),
      okCar(
        "Chevrolet",
        "Bel Air / Impala / Chevelle",
        "Saloon",
        5,
        "Classic 1950s–1970s American chrome cruisers with wide bench seats.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "chrysler",
    name: "Chrysler",
    popularInUk: true,
    country: "USA",
    models: [
      okCar(
        "Chrysler",
        "300C / 300",
        "Saloon",
        5,
        "Large bold executive saloon with deep leather seats.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Chrysler",
        "Crossfire",
        "Coupe / Sports",
        2,
        "Two-seater sports coupe or roadster with central console.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Chrysler",
        "PT Cruiser",
        "Hatchback",
        5,
        "Retro-styled 5-seater hatchback with removable rear seats.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Chrysler",
        "Sebring / 200",
        "Saloon",
        5,
        "Comfortable American mid-size saloon or convertible.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Chrysler",
        "Voyager / Grand Voyager (7-Seater)",
        7,
        "Stow ‘n Go 7-seater MPV with 3 seating rows."
      ),
    ],
  },
  {
    id: "citroen",
    name: "Citroën",
    popularInUk: true,
    country: "France",
    models: [
      okCar(
        "Citroën",
        "C1",
        "City Car",
        4,
        "Ultra-compact 4-seater city car.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Citroën",
        "C3 / e-C3",
        "Hatchback",
        5,
        "Comfortable 5-door supermini with soft Citroen Advanced Comfort seats.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Citroën",
        "C3 Aircross",
        "Crossover",
        5,
        "Quirky compact 5-seater crossover with elevated view.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Citroën",
        "C4 / e-C4 / C4 Cactus",
        "Hatchback",
        5,
        "5-door family hatchback with sofa-style comfort seats and Airbump exterior.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Citroën",
        "C5 Aircross",
        "SUV",
        5,
        "Spacious 5-seater SUV with three independent sliding rear seats.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Citroën",
        "C5 X",
        "Estate",
        5,
        "Luxury crossover saloon/estate with lounge-like cabin.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Citroën",
        "Berlingo (5-Seater)",
        "5-Seater MPV",
        5,
        "High-roof practical 5-seater family vehicle.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Citroën",
        "Grand C4 Picasso / SpaceTourer (7-Seater)",
        7,
        "Family people carrier with 7 seats and 3 rows."
      ),
      okCar(
        "Citroën",
        "2CV / Dyane / Ami",
        "City Car",
        4,
        "Classic French icon with hammock-style tubular seats.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Citroën",
        "DS / ID / CX / XM / Xantia",
        "Saloon",
        5,
        "Historic hydropneumatic French executive saloons.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Citroën",
        "Saxo / AX / Xsara",
        "Hatchback",
        5,
        "Classic French superminis.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "cupra",
    name: "Cupra",
    popularInUk: true,
    country: "Spain",
    models: [
      okCar(
        "Cupra",
        "Formentor",
        "Crossover",
        5,
        "Sporty 5-seater coupe crossover with copper accents and sports seats.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Cupra",
        "Born (Electric)",
        "Hatchback",
        5,
        "All-electric hot hatchback with bucket seats made from upcycled ocean plastics.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Cupra",
        "Leon / Leon Estate",
        "Hatchback",
        5,
        "Performance family hatchback or estate.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Cupra",
        "Ateca",
        "SUV",
        5,
        "High-performance 5-seater compact SUV.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Cupra",
        "Tavascan",
        "SUV",
        5,
        "All-electric 5-seater coupe SUV with sculptural spine console.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Cupra",
        "Terramar",
        "SUV",
        5,
        "Dynamic 5-seater hybrid sports SUV.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "dacia",
    name: "Dacia",
    popularInUk: true,
    country: "Romania",
    models: [
      okCar(
        "Dacia",
        "Sandero / Sandero Stepway",
        "Hatchback",
        5,
        "UK’s best-value 5-door hatchback with hard-wearing fabric cabin.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Dacia",
        "Duster",
        "SUV",
        5,
        "Robust 5-seater SUV with durable surfaces, high ground clearance, and large boot.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Dacia",
        "Spring (Electric)",
        "City Car",
        4,
        "Lightweight urban electric city car with simple, easy-to-clean layout.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Dacia",
        "Logan MCV (5-Seater Estate)",
        "Estate",
        5,
        "Massive boot space in a straightforward 5-seater estate.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Dacia",
        "Jogger (7-Seater)",
        7,
        "Affordable 7-seater family estate with 3 rows of seats."
      ),
    ],
  },
  {
    id: "daewoo",
    name: "Daewoo",
    popularInUk: true,
    country: "South Korea",
    models: [
      okCar(
        "Daewoo",
        "Matiz",
        "City Car",
        4,
        "Tiny 4-seater Korean city car.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Daewoo",
        "Lanos / Nexia / Kalos",
        "Hatchback",
        5,
        "Compact 5-seater budget hatchbacks.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Daewoo",
        "Nubira / Leganza",
        "Saloon",
        5,
        "Family saloons and estates.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Daewoo",
        "Tacuma (5-Seater MPV)",
        "5-Seater MPV",
        5,
        "Spacious 5-seater compact MPV.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "daihatsu",
    name: "Daihatsu",
    popularInUk: true,
    country: "Japan",
    models: [
      okCar(
        "Daihatsu",
        "Copen",
        "Convertible",
        2,
        "Tiny 2-seater Japanese kei roadster with folding hardtop.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Daihatsu",
        "Sirion / Charade",
        "Hatchback",
        5,
        "Compact Japanese 5-door city supermini.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Daihatsu",
        "Terios",
        "SUV",
        5,
        "Narrow 5-seater compact 4x4.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Daihatsu",
        "Materia",
        "Hatchback",
        5,
        "Boxy Japanese tall hatchback with glowing blue speaker surrounds.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Daihatsu",
        "Cuore / Domino",
        "City Car",
        4,
        "Ultra-lightweight Japanese city car.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Daihatsu",
        "Fourtrak (7-Seater)",
        7,
        "Heavy-duty 4x4 with inward-facing rear bench seats (7 seats)."
      ),
    ],
  },
  {
    id: "delorean",
    name: "DeLorean",
    popularInUk: true,
    country: "UK / USA",
    models: [
      okCar(
        "DeLorean",
        "DMC-12",
        "Coupe / Sports",
        2,
        "Stainless-steel British-built icon with gullwing doors and 2 leather seats.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "DeLorean",
        "Alpha5 (Concept / EV)",
        "Coupe / Sports",
        4,
        "Modern 4-seater electric grand tourer.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "dodge",
    name: "Dodge",
    popularInUk: true,
    country: "USA",
    models: [
      okCar(
        "Dodge",
        "Challenger",
        "Coupe / Sports",
        5,
        "American muscle coupe with spacious interior and sports seats.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Dodge",
        "Charger",
        "Saloon",
        5,
        "Muscle 4-door sports saloon with wide cabin.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Dodge",
        "Viper (RT/10 / GTS / ACR)",
        "Coupe / Sports",
        2,
        "V10-powered 2-seater American supercar.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Dodge",
        "Caliber / Nitro",
        "Crossover",
        5,
        "Bold American 5-seater crossover/SUV with slide-out boot speakers.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Dodge",
        "Durango (7-Seater)",
        7,
        "Large 3-row American SUV with 7 seats."
      ),
      overFiveSeats(
        "Dodge",
        "Grand Caravan (7-Seater)",
        7,
        "Family minivan with 7 seats."
      ),
    ],
  },
  {
    id: "ds-automobiles",
    name: "DS Automobiles",
    popularInUk: true,
    country: "France",
    models: [
      okCar(
        "DS Automobiles",
        "DS 3 / DS 3 Crossback",
        "Crossover",
        5,
        "French avant-garde compact crossover with diamond-pattern buttons.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "DS Automobiles",
        "DS 4",
        "Hatchback",
        5,
        "Premium French hatchback with hidden air vents and watchstrap leather.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "DS Automobiles",
        "DS 7 / DS 7 Crossback",
        "SUV",
        5,
        "Luxury 5-seater SUV with B.R.M revolving timepiece and crystal scroll wheels.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "DS Automobiles",
        "DS 9",
        "Saloon",
        5,
        "Executive luxury French saloon with massaging rear seats.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "ferrari",
    name: "Ferrari",
    popularInUk: true,
    country: "Italy",
    models: [
      okCar(
        "Ferrari",
        "458 Italia / 488 / F8 Tributo",
        "Coupe / Sports",
        2,
        "Mid-engine V8 Italian supercar with carbon-fibre steering wheel with shift lights.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Ferrari",
        "296 GTB / GTS",
        "Coupe / Sports",
        2,
        "V6 hybrid 2-seater supercar with digital cockpit.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Ferrari",
        "Roma / Portofino / California",
        "Coupe / Sports",
        4,
        "Elegant 2+2 grand tourer with dual-cockpit interior.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Ferrari",
        "812 Superfast / F12 Berlinetta",
        "Coupe / Sports",
        2,
        "Front-engine V12 2-seater grand tourer.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Ferrari",
        "360 Modena / F430",
        "Coupe / Sports",
        2,
        "Millennium-era V8 mid-engine Italian sports cars.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Ferrari",
        "Purosangue",
        "SUV",
        4,
        "Ferrari’s 4-seater V12 sports vehicle with welcome-door access.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Ferrari",
        "FF / GTC4Lusso",
        "Estate",
        4,
        "Four-wheel-drive 4-seater Italian shooting brake.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Ferrari",
        "Testarossa / 512 TR",
        "Coupe / Sports",
        2,
        "1980s side-straked 2-seater supercar with tan leather interior.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Ferrari",
        "LaFerrari / Enzo / F40 / F50",
        "Coupe / Sports",
        2,
        "Collector hypercars with lightweight carbon 2-seater cabins.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "fiat",
    name: "Fiat",
    popularInUk: true,
    country: "Italy",
    models: [
      okCar(
        "Fiat",
        "500 / 500 Hybrid",
        "City Car",
        4,
        "Beloved Italian retro city car with colour-coded body dash.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Fiat",
        "500e (Electric)",
        "City Car",
        4,
        "Next-gen electric city runaround with wide touchscreen and wireless pad.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Fiat",
        "Panda / Panda 4x4",
        "City Car",
        5,
        "Rugged, practical Italian boxy city car with deep dashboard pocket.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Fiat",
        "Punto / Grande Punto / Evo",
        "Hatchback",
        5,
        "Classic 5-seater family supermini.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Fiat",
        "Tipo (Hatchback / Saloon / Estate)",
        "Hatchback",
        5,
        "Roomy 5-seater family car with high value.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Fiat",
        "500X",
        "Crossover",
        5,
        "Compact 5-seater Italian crossover.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Fiat",
        "500L (5-Seater)",
        "5-Seater MPV",
        5,
        "Tall 5-seater family MPV with expansive panoramic visibility.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Fiat",
        "Multipla (6-Seater)",
        6,
        "Unique 6-seater family car with 3-abreast seating front and back (exceeds 5 seats)."
      ),
      overFiveSeats(
        "Fiat",
        "500L Living (7-Seater)",
        7,
        "Extended 7-seater version of the 500L."
      ),
      okCar(
        "Fiat",
        "Coupe / Barchetta",
        "Coupe / Sports",
        4,
        "1990s Italian styling classics with pininfarina touches.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "fisker",
    name: "Fisker",
    popularInUk: false,
    country: "USA",
    models: [
      okCar(
        "Fisker",
        "Ocean",
        "SUV",
        5,
        "Electric 5-seater SUV with rotating central screen and California solar roof mode.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Fisker",
        "Karma",
        "Saloon",
        4,
        "Luxury plug-in hybrid sports saloon with reclaimed timber trim.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "ford",
    name: "Ford",
    popularInUk: true,
    country: "USA / UK",
    models: [
      okCar(
        "Ford",
        "Fiesta",
        "Hatchback",
        5,
        "UK’s all-time favourite 5-seater hatchback with easy-to-vacuum seats.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Ford",
        "Ka / Ka+",
        "City Car",
        4,
        "Compact city car with simple, accessible footwells.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Ford",
        "Focus / Focus ST",
        "Hatchback",
        5,
        "Spacious 5-seater family hatchback or estate.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Ford",
        "Puma / Puma ST",
        "Crossover",
        5,
        "Modern top-selling crossover with waterproof MegaBox boot lining.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Ford",
        "Kuga",
        "SUV",
        5,
        "Full-sized 5-seater family SUV with elevated driving position.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Ford",
        "EcoSport",
        "Crossover",
        5,
        "Compact high-riding SUV with side-hinged boot.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Ford",
        "Mondeo",
        "Saloon",
        5,
        "Executive saloon or estate with massive boot and deep rear legroom.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Ford",
        "Mustang Mach-E / Capri / Explorer EV",
        "SUV",
        5,
        "All-electric 5-seater Ford SUV with large central portrait touchscreen.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Ford",
        "Mustang (Coupe / Convertible)",
        "Coupe / Sports",
        4,
        "Iconic American 4-seater muscle sports car.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Ford",
        "B-Max / C-Max (5-Seater)",
        "5-Seater MPV",
        5,
        "5-seater family MPV with sliding door tracks.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Ford",
        "Ranger (Double Cab)",
        "Pickup",
        5,
        "5-seater pickup truck—passenger interior cabin only.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Ford",
        "Escort / Sierra / Cortina / Capri (Classic)",
        "Saloon",
        5,
        "Iconic British historic Ford family saloons.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Ford",
        "Grand C-Max (7-Seater)",
        7,
        "7-seater compact MPV with 3 rows of seats."
      ),
      overFiveSeats(
        "Ford",
        "Galaxy / S-Max (7-Seater)",
        7,
        "Large 7-seater family MPV with 3 rows of individual seats."
      ),
      overFiveSeats(
        "Ford",
        "Tourneo Connect / Custom (7–9 Seater)",
        8,
        "Multi-row passenger people carrier with 7+ seats."
      ),
    ],
  },
  {
    id: "genesis",
    name: "Genesis",
    popularInUk: true,
    country: "South Korea",
    models: [
      okCar(
        "Genesis",
        "G70 (Saloon & Shooting Brake)",
        "Saloon",
        5,
        "Premium executive sports saloon or estate.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Genesis",
        "G80 / Electrified G80",
        "Saloon",
        5,
        "Executive luxury saloon with quilted nappa leather.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Genesis",
        "GV60 (Electric SUV)",
        "Crossover",
        5,
        "Luxury electric crossover featuring the revolving Crystal Sphere gear selector.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Genesis",
        "GV70 / Electrified GV70",
        "SUV",
        5,
        "Mid-sized luxury 5-seater SUV.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Genesis",
        "GV80 (5-Seater)",
        "SUV",
        5,
        "Flagship luxury 5-seater SUV.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Genesis",
        "GV80 (7-Seater)",
        7,
        "GV80 equipped with 3-row 7-seat configuration."
      ),
    ],
  },
  {
    id: "gwm-ora",
    name: "GWM / Ora",
    popularInUk: true,
    country: "China",
    models: [
      okCar(
        "GWM / Ora",
        "Ora 03 / Funky Cat",
        "Hatchback",
        5,
        "Retro-modern electric 5-door hatchback with dual-tone pastel leatherette cabin.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "GWM / Ora",
        "Ora 07 / Lightning Cat",
        "Saloon",
        5,
        "Streamlined electric 4-door coupe saloon.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "honda",
    name: "Honda",
    popularInUk: true,
    country: "Japan",
    models: [
      okCar(
        "Honda",
        "Civic (all generations & Type R)",
        "Hatchback",
        5,
        "Iconic Japanese 5-door hatchback with metal mesh vent fascia.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Honda",
        "Jazz",
        "Hatchback",
        5,
        "Supermini with Magic Seats that flip up cinema-style for easy hoovering.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Honda",
        "HR-V",
        "Crossover",
        5,
        "Sleek 5-seater crossover with coupe roofline.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Honda",
        "CR-V (5-Seater)",
        "SUV",
        5,
        "Reliable, spacious 5-seater family SUV.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Honda",
        "CR-V (7-Seater)",
        7,
        "CR-V variant equipped with 3rd row (7 seats)."
      ),
      okCar(
        "Honda",
        "ZR-V",
        "SUV",
        5,
        "Mid-sized 5-seater hybrid SUV.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Honda",
        "Honda e (Electric)",
        "City Car",
        4,
        "Retro-futuristic electric city car with full-width wood dash and 5 digital screens.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Honda",
        "S2000",
        "Convertible",
        2,
        "Legendary 9,000rpm 2-seater roadster with digital dash.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Honda",
        "Accord (Saloon & Tourer)",
        "Saloon",
        5,
        "Executive Japanese saloon or estate.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Honda",
        "Stream / FR-V (6-Seater)",
        6,
        "6-seater vehicle with 3x3 seating layout (exceeds 5 seats)."
      ),
    ],
  },
  {
    id: "hyundai",
    name: "Hyundai",
    popularInUk: true,
    country: "South Korea",
    models: [
      okCar(
        "Hyundai",
        "i10",
        "City Car",
        5,
        "Compact 5-seater city hatchback with easy-care fabric seats.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Hyundai",
        "i20 / i20 N",
        "Hatchback",
        5,
        "Modern 5-seater supermini.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Hyundai",
        "i30 / i30 N / Tourer",
        "Hatchback",
        5,
        "Family hatchback or estate car.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Hyundai",
        "Bayon",
        "Crossover",
        5,
        "Compact 5-seater urban crossover.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Hyundai",
        "Kona / Kona Electric",
        "Crossover",
        5,
        "Popular 5-seater crossover with flat floor.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Hyundai",
        "Tucson",
        "SUV",
        5,
        "UK best-selling 5-seater SUV with hidden LED lighting.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Hyundai",
        "Ioniq 5",
        "Crossover",
        5,
        "Retro-pixel electric crossover with sliding Universal Island centre console.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Hyundai",
        "Ioniq 6",
        "Saloon",
        5,
        "Electrified streamliner saloon with cocoon-like interior.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Hyundai",
        "Santa Fe (5-Seater)",
        "SUV",
        5,
        "5-seater configuration of Hyundai’s large SUV.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Hyundai",
        "Santa Fe (7-Seater)",
        7,
        "Santa Fe with third-row seating (7 seats)."
      ),
      overFiveSeats(
        "Hyundai",
        "Staria (7–9 Seater)",
        8,
        "Futuristic multi-seater MPV with 7+ seats."
      ),
    ],
  },
  {
    id: "ineos",
    name: "Ineos",
    popularInUk: true,
    country: "UK",
    models: [
      okCar(
        "Ineos",
        "Grenadier (5-Seat Station Wagon)",
        "SUV",
        5,
        "Heavy-duty British 4x4 with aircraft overhead switchgear and drain plugs.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Ineos",
        "Grenadier Quartermaster",
        "Pickup",
        5,
        "5-seat double-cab pickup truck—interior cabin only.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "infiniti",
    name: "Infiniti",
    popularInUk: true,
    country: "Japan",
    models: [
      okCar(
        "Infiniti",
        "Q30 / QX30",
        "Hatchback",
        5,
        "Compact luxury hatchback or crossover.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Infiniti",
        "Q50",
        "Saloon",
        5,
        "Executive luxury sports saloon with dual touchscreens.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Infiniti",
        "Q70 / M35",
        "Saloon",
        5,
        "Large executive luxury saloon.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Infiniti",
        "QX70 / FX35 / FX50",
        "SUV",
        5,
        "Brawny 5-seater sports SUV.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Infiniti",
        "QX60 (7-Seater)",
        7,
        "Luxury 3-row 7-seater SUV."
      ),
    ],
  },
  {
    id: "isuzu",
    name: "Isuzu",
    popularInUk: true,
    country: "Japan",
    models: [
      okCar(
        "Isuzu",
        "D-Max (Double Cab 5-Seater)",
        "Pickup",
        5,
        "Rugged 5-seater pickup truck—passenger interior cabin only.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Isuzu",
        "Trooper / Bighorn (5-Seater)",
        "SUV",
        5,
        "Classic 5-seater 4x4.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Isuzu",
        "Trooper (7-Seater)",
        7,
        "7-seater heavy-duty 4x4 with 3 rows."
      ),
    ],
  },
  {
    id: "jaguar",
    name: "Jaguar",
    popularInUk: true,
    country: "UK",
    models: [
      okCar(
        "Jaguar",
        "XE",
        "Saloon",
        5,
        "Compact British executive sports saloon.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Jaguar",
        "XF (Saloon & Sportbrake Estate)",
        "Saloon",
        5,
        "Mid-size luxury saloon or estate with rotating air vents and rotary gear knob.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Jaguar",
        "XJ (all generations)",
        "Saloon",
        5,
        "Flagship British luxury saloon with burr walnut and leather.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Jaguar",
        "E-Pace",
        "Crossover",
        5,
        "Compact 5-seater luxury SUV.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Jaguar",
        "F-Pace / SVR",
        "SUV",
        5,
        "Full-sized 5-seater performance SUV.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Jaguar",
        "I-Pace (Electric)",
        "SUV",
        5,
        "All-electric 5-seater luxury SUV with glass roof.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Jaguar",
        "F-Type (Coupe / Convertible)",
        "Coupe / Sports",
        2,
        "Two-seater British sports car with deployable centre air vent.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Jaguar",
        "XK / XKR / XK8",
        "Coupe / Sports",
        4,
        "Classic V8 British grand tourer.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Jaguar",
        "X-Type / S-Type",
        "Saloon",
        5,
        "2000s British executive saloons and estates.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Jaguar",
        "E-Type",
        "Coupe / Sports",
        2,
        "Legendary 1960s British automotive sculpture.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "jeep",
    name: "Jeep",
    popularInUk: true,
    country: "USA",
    models: [
      okCar(
        "Jeep",
        "Renegade",
        "Crossover",
        5,
        "Compact 5-seater SUV with fun Easter-egg details.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Jeep",
        "Compass",
        "SUV",
        5,
        "Mid-sized 5-seater family SUV.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Jeep",
        "Avenger (Petrol & Electric)",
        "Crossover",
        5,
        "Compact 5-door European Car of the Year crossover.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Jeep",
        "Wrangler (2-Door / 4-Door 5-Seater)",
        "SUV",
        5,
        "Off-road legend with washable cabin and upright dash.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Jeep",
        "Cherokee / Grand Cherokee (5-Seater)",
        "SUV",
        5,
        "Luxury 5-seater American 4x4.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Jeep",
        "Grand Cherokee L (7-Seater)",
        7,
        "Long wheelbase 3-row 7-seater SUV."
      ),
      overFiveSeats(
        "Jeep",
        "Commander (7-Seater)",
        7,
        "Boxy 7-seater Jeep with stadium seating."
      ),
    ],
  },
  {
    id: "kia",
    name: "Kia",
    popularInUk: true,
    country: "South Korea",
    models: [
      okCar(
        "Kia",
        "Picanto",
        "City Car",
        5,
        "Compact 5-seater city hatchback with straightforward seats.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Kia",
        "Rio",
        "Hatchback",
        5,
        "Practical 5-seater supermini.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Kia",
        "Ceed / ProCeed / Ceed SW",
        "Hatchback",
        5,
        "Family hatchback, shooting brake, or estate.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Kia",
        "Stonic",
        "Crossover",
        5,
        "Urban 5-seater compact crossover.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Kia",
        "XCeed",
        "Crossover",
        5,
        "Coupe crossover with high seat position.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Kia",
        "Niro (Hybrid & EV)",
        "Crossover",
        5,
        "5-seater eco-crossover with recycled headlining.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Kia",
        "Sportage (all generations)",
        "SUV",
        5,
        "UK top-selling 5-seater family SUV with curved display.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Kia",
        "EV6 / EV6 GT",
        "Crossover",
        5,
        "All-electric 5-seater with floating centre console and relaxation seats.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Kia",
        "EV3",
        "Crossover",
        5,
        "Compact electric 5-seater SUV with slide-out table console.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Kia",
        "Sorento (7-Seater)",
        7,
        "Large 7-seater SUV with 3 rows of seats."
      ),
      overFiveSeats(
        "Kia",
        "EV9 (7-Seater)",
        7,
        "Flagship electric 7-seater SUV with 3 rows of seats."
      ),
      overFiveSeats(
        "Kia",
        "Carens / Sedona (7–8 Seater)",
        7,
        "Family MPV with 7 or 8 seats."
      ),
    ],
  },
  {
    id: "koenigsegg",
    name: "Koenigsegg",
    popularInUk: false,
    country: "Sweden",
    models: [
      okCar(
        "Koenigsegg",
        "Agera / CC8S / CCX",
        "Coupe / Sports",
        2,
        "Carbon-fibre 2-seater Swedish megacar with dihedral synchro-helix doors.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Koenigsegg",
        "Jesko / Regera / One:1",
        "Coupe / Sports",
        2,
        "Extreme 2-seater track megacar.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Koenigsegg",
        "Gemera (4-Seater GT)",
        "Coupe / Sports",
        4,
        "Four-seater mega-GT with 8 cup holders and 4 full-sized sports seats.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "lada",
    name: "Lada",
    popularInUk: true,
    country: "Russia",
    models: [
      okCar(
        "Lada",
        "Niva (4x4)",
        "SUV",
        4,
        "Rugged utilitarian 4x4 with rubber mats.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Lada",
        "Riva / 1200 / 1500",
        "Saloon",
        5,
        "Classic square-rigged saloon with vinyl bench seats.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Lada",
        "Samara",
        "Hatchback",
        5,
        "1980s front-wheel-drive hatchback.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "lamborghini",
    name: "Lamborghini",
    popularInUk: true,
    country: "Italy",
    models: [
      okCar(
        "Lamborghini",
        "Huracan (LP610 / EVO / STO / Tecnica)",
        "Coupe / Sports",
        2,
        "V10 2-seater Italian supercar with fighter-jet missile start switch.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Lamborghini",
        "Gallardo",
        "Coupe / Sports",
        2,
        "Classic 2-seater V10 sports supercar.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Lamborghini",
        "Aventador (LP700 / S / SVJ)",
        "Coupe / Sports",
        2,
        "V12 2-seater Italian flagship with scissor doors.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Lamborghini",
        "Revuelto",
        "Coupe / Sports",
        2,
        "V12 hybrid flagship supercar with 3 digital displays.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Lamborghini",
        "Urus / Urus Performante",
        "SUV",
        5,
        "Super-SUV with 5 sports seats and dual touchscreens.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Lamborghini",
        "Murcielago / Diablo / Countach / Miura",
        "Coupe / Sports",
        2,
        "Historic iconic Italian V12 2-seater poster cars.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "lancia",
    name: "Lancia",
    popularInUk: true,
    country: "Italy",
    models: [
      okCar(
        "Lancia",
        "Delta HF Integrale",
        "Hatchback",
        5,
        "World Rally icon with green gauges and Recaro bucket seats.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Lancia",
        "Ypsilon (Classic & New EV)",
        "Hatchback",
        5,
        "Chic Italian city hatchback with coffee-table console.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Lancia",
        "Stratos / 037",
        "Coupe / Sports",
        2,
        "Rally-bred 2-seater sports legends.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Lancia",
        "Thema 8.32 / Fulvia / Aurelia",
        "Saloon",
        5,
        "Historic Italian luxury sports saloons.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "land-rover",
    name: "Land Rover",
    popularInUk: true,
    country: "UK",
    models: [
      okCar(
        "Land Rover",
        "Defender 90 (Classic & New)",
        "SUV",
        5,
        "Short-wheelbase British 4x4 with 5 seats and durable surfaces.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Land Rover",
        "Defender 110 (5-Seater)",
        "SUV",
        5,
        "Full-sized 5-seater Defender with rubber flooring.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Land Rover",
        "Defender 110 (7-Seater 5+2)",
        7,
        "Defender 110 with third-row seating (7 seats)."
      ),
      overFiveSeats(
        "Land Rover",
        "Defender 130 (8-Seater)",
        8,
        "Extended 8-seater Defender with 3 full rows."
      ),
      okCar(
        "Land Rover",
        "Discovery Sport (5-Seater)",
        "SUV",
        5,
        "5-seater configuration of Discovery Sport.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Land Rover",
        "Discovery Sport (7-Seater 5+2)",
        7,
        "Discovery Sport with 7 seats."
      ),
      okCar(
        "Land Rover",
        "Freelander 1 & 2",
        "SUV",
        5,
        "Compact 5-seater British SUV with rear step.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Land Rover",
        "Discovery 1, 2, 3, 4, 5 (7-Seater)",
        7,
        "Full-sized 7-seater British family SUV with 3 rows of seats."
      ),
    ],
  },
  {
    id: "range-rover",
    name: "Range Rover",
    popularInUk: true,
    country: "UK",
    models: [
      okCar(
        "Range Rover",
        "Range Rover Evoque",
        "SUV",
        5,
        "Compact luxury 5-seater SUV.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Range Rover",
        "Range Rover Velar",
        "SUV",
        5,
        "Sleek luxury 5-seater SUV with flush door handles and Touch Pro Duo.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Range Rover",
        "Range Rover Sport (5-Seater)",
        "SUV",
        5,
        "Dynamic luxury 5-seater SUV.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Range Rover",
        "Range Rover (Vogue / Standard Wheelbase)",
        "SUV",
        5,
        "The pinnacle luxury 5-seater British 4x4 with split tailgate.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Range Rover",
        "Range Rover Sport (7-Seater with 3rd row)",
        7,
        "Range Rover Sport with 7 seats."
      ),
      overFiveSeats(
        "Range Rover",
        "Range Rover LWB (7-Seater)",
        7,
        "Long wheelbase Range Rover with 3-row 7-seat configuration."
      ),
    ],
  },
  {
    id: "leapmotor",
    name: "Leapmotor",
    popularInUk: true,
    country: "China",
    models: [
      okCar(
        "Leapmotor",
        "T03",
        "City Car",
        4,
        "Compact affordable 4-seater electric city car with glass roof.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Leapmotor",
        "C10",
        "SUV",
        5,
        "Modern 5-seater family electric/hybrid SUV with organic silicone upholstery.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Leapmotor",
        "C16 (6-Seater)",
        6,
        "6-seater family SUV with 3 rows of seating."
      ),
    ],
  },
  {
    id: "lexus",
    name: "Lexus",
    popularInUk: true,
    country: "Japan",
    models: [
      okCar(
        "Lexus",
        "LBX",
        "Crossover",
        5,
        "Compact luxury 5-seater hybrid crossover with tailored materials.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Lexus",
        "UX (Hybrid & Electric)",
        "Crossover",
        5,
        "Urban 5-seater luxury crossover with washi-paper dash texture.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Lexus",
        "NX (Hybrid & PHEV)",
        "SUV",
        5,
        "Popular mid-sized 5-seater luxury SUV with Tazuna cockpit.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Lexus",
        "RX (5-Seater)",
        "SUV",
        5,
        "Full-sized luxury 5-seater SUV.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Lexus",
        "RX L (7-Seater)",
        7,
        "Extended 7-seater RX with 3rd row."
      ),
      okCar(
        "Lexus",
        "RZ (Electric SUV)",
        "SUV",
        5,
        "All-electric 5-seater luxury SUV with radiant knee heaters.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Lexus",
        "CT 200h",
        "Hatchback",
        5,
        "Compact luxury hybrid hatchback.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Lexus",
        "IS / ES / GS / LS",
        "Saloon",
        5,
        "Executive luxury saloons with whisper-quiet cabins.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Lexus",
        "RC / LC 500",
        "Coupe / Sports",
        4,
        "Handcrafted luxury sports coupe with draped Alcantara door cards.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Lexus",
        "LFA",
        "Coupe / Sports",
        2,
        "Iconic V10 2-seater carbon supercar.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Lexus",
        "LM (Luxury MPV 4–7 Seats)",
        7,
        "Executive luxury people carrier (van-based format)."
      ),
    ],
  },
  {
    id: "lincoln",
    name: "Lincoln",
    popularInUk: false,
    country: "USA",
    models: [
      okCar(
        "Lincoln",
        "Continental / Town Car",
        "Saloon",
        5,
        "Classic American full-sized luxury cruiser with deep bench seats.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Lincoln",
        "Corsair / Nautilus",
        "SUV",
        5,
        "Luxury 5-seater American SUV.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Lincoln",
        "Aviator / Navigator (7–8 Seater)",
        7,
        "Large 3-row American luxury SUV with 7 to 8 seats."
      ),
    ],
  },
  {
    id: "lotus",
    name: "Lotus",
    popularInUk: true,
    country: "UK",
    models: [
      okCar(
        "Lotus",
        "Elise / Exige",
        "Coupe / Sports",
        2,
        "Extruded aluminium 2-seater British lightweight roadster.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Lotus",
        "Evora",
        "Coupe / Sports",
        4,
        "2+2 mid-engine British sports coupe.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Lotus",
        "Emira",
        "Coupe / Sports",
        2,
        "Modern 2-seater mid-engine sports car with high-definition digital dash.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Lotus",
        "Esprit (Classic)",
        "Coupe / Sports",
        2,
        "James Bond wedge icon 2-seater sports car.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Lotus",
        "Eletre (Hyper-SUV 5-Seater)",
        "SUV",
        5,
        "All-electric hyper-SUV with 5 sports seats.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Lotus",
        "Emeya (Hyper-GT)",
        "Saloon",
        5,
        "Electric 4-door hyper-GT with sustainable fabric interior.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Lotus",
        "Seven / Elan",
        "Convertible",
        2,
        "Historic Colin Chapman lightweight sports roadsters.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "lucid",
    name: "Lucid",
    popularInUk: false,
    country: "USA",
    models: [
      okCar(
        "Lucid",
        "Air (Pure / Touring / Grand Touring / Sapphire)",
        "Saloon",
        5,
        "Ultra-luxury electric saloon with Glass Canopy roof and 34-inch curved 5K display.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Lucid",
        "Gravity (7-Seater SUV)",
        7,
        "3-row luxury electric SUV with 7 seats."
      ),
    ],
  },
  {
    id: "maserati",
    name: "Maserati",
    popularInUk: true,
    country: "Italy",
    models: [
      okCar(
        "Maserati",
        "Ghibli",
        "Saloon",
        5,
        "Italian executive sports saloon with Poltrona Frau leather and analogue dash clock.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Maserati",
        "Quattroporte",
        "Saloon",
        5,
        "Full-sized luxury Italian sports saloon.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Maserati",
        "GranTurismo / GranCabrio",
        "Coupe / Sports",
        4,
        "V8 or electric 4-seater grand tourer.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Maserati",
        "Grecale",
        "SUV",
        5,
        "Compact luxury 5-seater SUV.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Maserati",
        "Levante",
        "SUV",
        5,
        "Mid-sized luxury 5-seater Italian SUV.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Maserati",
        "MC20 / Cielo",
        "Coupe / Sports",
        2,
        "Mid-engine carbon 2-seater supercar with butterfly doors.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Maserati",
        "3200 GT / 4200 / Biturbo",
        "Coupe / Sports",
        4,
        "Classic Italian grand tourers with boomerang LED tail lights.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "maybach",
    name: "Maybach",
    popularInUk: true,
    country: "Germany",
    models: [
      okCar(
        "Maybach",
        "57 / 62",
        "Saloon",
        5,
        "Ultra-luxury German chauffeur saloon with electrotransparent roof and silver champagne flutes.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Maybach",
        "Mercedes-Maybach S-Class",
        "Saloon",
        5,
        "Flagship executive saloon with calf-rest massage rear seats.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Maybach",
        "Mercedes-Maybach GLS",
        "SUV",
        5,
        "Super-luxury 5-seater SUV with extending electric running boards.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "mazda",
    name: "Mazda",
    popularInUk: true,
    country: "Japan",
    models: [
      okCar(
        "Mazda",
        "Mazda 2 / 2 Hybrid",
        "Hatchback",
        5,
        "Compact 5-seater Japanese supermini.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Mazda",
        "Mazda 3 (Hatchback & Saloon)",
        "Hatchback",
        5,
        "Award-winning minimalist Japanese cabin with rotary dial controls.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Mazda",
        "Mazda 6 (Saloon & Tourer)",
        "Saloon",
        5,
        "Executive saloon or estate with deep legroom.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Mazda",
        "MX-5 Miata (NA / NB / NC / ND & RF)",
        "Convertible",
        2,
        "The world’s best-selling 2-seater convertible roadster.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Mazda",
        "CX-3 / CX-30",
        "Crossover",
        5,
        "Compact 5-seater family crossover.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Mazda",
        "CX-5",
        "SUV",
        5,
        "UK favourite 5-seater family SUV with large boot.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Mazda",
        "CX-60",
        "SUV",
        5,
        "Premium 5-seater SUV with woven Japanese textiles and maple wood.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Mazda",
        "MX-30 (EV & R-EV)",
        "Crossover",
        5,
        "Eco crossover with freestyle suicide doors and heritage cork trim.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Mazda",
        "RX-7 / RX-8",
        "Coupe / Sports",
        4,
        "Rotary-engined Japanese sports coupes with driver-focused cockpits.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Mazda",
        "CX-80 (7-Seater)",
        7,
        "Flagship 7-seater SUV with 3 rows of seats."
      ),
      overFiveSeats(
        "Mazda",
        "Mazda 5 (7-Seater MPV)",
        7,
        "Sliding-door 7-seater MPV with Karakuri seating."
      ),
    ],
  },
  {
    id: "mclaren",
    name: "McLaren",
    popularInUk: true,
    country: "UK",
    models: [
      okCar(
        "McLaren",
        "720S / 750S / 765LT",
        "Coupe / Sports",
        2,
        "British carbon-tub 2-seater supercar with folding driver display.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "McLaren",
        "570S / 540C / 600LT",
        "Coupe / Sports",
        2,
        "Sports Series 2-seater supercar with dihedral doors.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "McLaren",
        "Artura (Hybrid)",
        "Coupe / Sports",
        2,
        "V6 hybrid British supercar.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "McLaren",
        "GT / GTS",
        "Coupe / Sports",
        2,
        "Grand touring supercar with luggage bay beneath rear glass.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "McLaren",
        "12C / 650S / 675LT",
        "Coupe / Sports",
        2,
        "First-generation modern McLaren 2-seater supercars.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "McLaren",
        "P1 / Senna / Speedtail",
        "Coupe / Sports",
        2,
        "Hypercars with extreme lightweight carbon interiors.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "McLaren",
        "F1 (Classic 3-Seater)",
        "Coupe / Sports",
        3,
        "Legendary 1990s supercar with central driving position and 2 passenger seats.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "mercedes-benz",
    name: "Mercedes-Benz",
    popularInUk: true,
    country: "Germany",
    models: [
      okCar(
        "Mercedes-Benz",
        "A-Class (Hatchback & Saloon)",
        "Hatchback",
        5,
        "Popular premium 5-seater family hatchback with turbine air vents.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Mercedes-Benz",
        "B-Class (5-Seater)",
        "5-Seater MPV",
        5,
        "Compact 5-seater MPV with upright seating.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Mercedes-Benz",
        "C-Class (Saloon, Estate, Coupe, Cabriolet)",
        "Saloon",
        5,
        "Executive German saloon or estate with large central screen.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Mercedes-Benz",
        "E-Class (Saloon & Estate)",
        "Saloon",
        5,
        "Executive favourite across all generations with Superscreen dash.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Mercedes-Benz",
        "S-Class (all generations)",
        "Saloon",
        5,
        "The benchmark luxury limousine with lounge-like seats.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Mercedes-Benz",
        "CLA / CLS (Coupe & Shooting Brake)",
        "Coupe / Sports",
        5,
        "Four-door coupe with frameless windows.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Mercedes-Benz",
        "GLA",
        "Crossover",
        5,
        "Compact 5-seater luxury crossover.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Mercedes-Benz",
        "GLB (5-Seater)",
        "SUV",
        5,
        "Boxy 5-seater family SUV with large boot.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Mercedes-Benz",
        "GLB (7-Seater)",
        7,
        "GLB equipped with 3rd row (7 seats)."
      ),
      okCar(
        "Mercedes-Benz",
        "GLC (SUV & Coupe)",
        "SUV",
        5,
        "Top-selling 5-seater luxury SUV.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Mercedes-Benz",
        "GLE (5-Seater)",
        "SUV",
        5,
        "Full-sized 5-seater luxury SUV.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Mercedes-Benz",
        "GLE (7-Seater)",
        7,
        "GLE with third-row seating (7 seats)."
      ),
      overFiveSeats(
        "Mercedes-Benz",
        "GLS (7-Seater)",
        7,
        "Full-size 7-seater luxury SUV with 3 electric rows."
      ),
      okCar(
        "Mercedes-Benz",
        "G-Class (G-Wagen 5-Seater)",
        "SUV",
        5,
        "Iconic boxy 4x4 with 5 seats and grab handle on passenger dash.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Mercedes-Benz",
        "SL / SLC / SLK",
        "Convertible",
        2,
        "Classic 2-seater sports roadster with folding roof.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Mercedes-Benz",
        "AMG GT (Coupe & 4-Door)",
        "Coupe / Sports",
        4,
        "High-performance sports car with V8 power.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Mercedes-Benz",
        "EQA / EQB (5-Seat) / EQC / EQE / EQS",
        "SUV",
        5,
        "All-electric 5-seater Mercedes models with Hyperscreen dashboard.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Mercedes-Benz",
        "EQB (7-Seater)",
        7,
        "Electric 7-seater SUV with 3 seating rows."
      ),
      overFiveSeats(
        "Mercedes-Benz",
        "V-Class / Vito Tourer (7–8 Seater)",
        8,
        "Luxury passenger van with 7 or 8 seats."
      ),
    ],
  },
  {
    id: "mg-motor",
    name: "MG (MG Motor & Classic MG)",
    popularInUk: true,
    country: "UK / China",
    models: [
      okCar(
        "MG (MG Motor & Classic MG)",
        "MG3",
        "Hatchback",
        5,
        "Affordable 5-seater supermini.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "MG (MG Motor & Classic MG)",
        "MG4 EV (inc. XPOWER)",
        "Hatchback",
        5,
        "UK top-selling electric family hatchback with floating dash shelf.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "MG (MG Motor & Classic MG)",
        "MG5 EV (Estate)",
        "Estate",
        5,
        "Practical all-electric 5-seater estate car with massive boot.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "MG (MG Motor & Classic MG)",
        "MG ZS / ZS EV",
        "Crossover",
        5,
        "Popular compact 5-seater family crossover.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "MG (MG Motor & Classic MG)",
        "MG HS",
        "SUV",
        5,
        "Mid-sized 5-seater family SUV with leatherette upholstery.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "MG (MG Motor & Classic MG)",
        "Cyberster",
        "Convertible",
        2,
        "All-electric British 2-seater sports roadster with scissor doors.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "MG (MG Motor & Classic MG)",
        "MGB / MGC / MGA (Classic)",
        "Convertible",
        2,
        "Classic British roadster with wire wheels.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "MG (MG Motor & Classic MG)",
        "MGF / MG TF",
        "Convertible",
        2,
        "1990s mid-engine 2-seater British roadster.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "MG (MG Motor & Classic MG)",
        "MG ZR / ZS / ZT (2000s)",
        "Hatchback",
        5,
        "Hot-hatch and sports saloons from the Rover era.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "mini",
    name: "Mini",
    popularInUk: true,
    country: "UK",
    models: [
      okCar(
        "Mini",
        "Mini Hatch (3-Door & 5-Door)",
        "Hatchback",
        5,
        "Modern British classic with round OLED central display and toggle switches.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Mini",
        "Mini Convertible",
        "Convertible",
        4,
        "Open-top 4-seater with Union Jack fabric roof option.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Mini",
        "Mini Clubman",
        "Estate",
        5,
        "Compact estate with iconic split barn-door boot.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Mini",
        "Mini Countryman",
        "SUV",
        5,
        "Full-sized 5-seater crossover SUV.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Mini",
        "Mini Aceman",
        "Crossover",
        5,
        "All-electric compact 5-seater crossover with knitted dashboard textiles.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Mini",
        "Mini Coupe / Roadster",
        "Coupe / Sports",
        2,
        "Sporty 2-seater with reverse baseball-cap roof.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Mini",
        "Mini Paceman",
        "Crossover",
        4,
        "Coupe version of the Countryman with centre rail.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "mitsubishi",
    name: "Mitsubishi",
    popularInUk: true,
    country: "Japan",
    models: [
      okCar(
        "Mitsubishi",
        "Colt / Mirage",
        "City Car",
        5,
        "Compact 5-seater Japanese city hatchback.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Mitsubishi",
        "Lancer / Lancer Evolution (Evo I–X)",
        "Saloon",
        5,
        "World Rally icon with Recaro bucket seats.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Mitsubishi",
        "ASX",
        "Crossover",
        5,
        "Compact 5-seater crossover.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Mitsubishi",
        "Eclipse Cross",
        "Crossover",
        5,
        "Coupe SUV with split rear window.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Mitsubishi",
        "Outlander (5-Seater)",
        "SUV",
        5,
        "5-seater plug-in hybrid SUV.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Mitsubishi",
        "Outlander (7-Seater)",
        7,
        "Outlander with fold-flat 3rd row (7 seats)."
      ),
      okCar(
        "Mitsubishi",
        "Shogun / Pajero (5-Seater)",
        "SUV",
        5,
        "Heavy-duty Japanese 4x4.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Mitsubishi",
        "Shogun (7-Seater LWB)",
        7,
        "7-seater long-wheelbase Shogun."
      ),
      okCar(
        "Mitsubishi",
        "L200 (Double Cab)",
        "Pickup",
        5,
        "5-seater pickup truck—passenger cabin only.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Mitsubishi",
        "Grandis (7-Seater)",
        7,
        "7-seater family MPV with 3 rows of seats."
      ),
    ],
  },
  {
    id: "morgan",
    name: "Morgan",
    popularInUk: true,
    country: "UK",
    models: [
      okCar(
        "Morgan",
        "Plus Four / Plus Six",
        "Convertible",
        2,
        "Handcrafted British sports roadster with ash wood frame and leather cabin.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Morgan",
        "3 Wheeler / Super 3",
        "Convertible",
        2,
        "Open-cockpit 3-wheeled British classic with waterproof dials.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Morgan",
        "Aero 8",
        "Coupe / Sports",
        2,
        "V8-powered aluminium British sports car.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Morgan",
        "4/4 / Plus 8 (Classic)",
        "Convertible",
        2,
        "Historic British classic roadsters.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "nissan",
    name: "Nissan",
    popularInUk: true,
    country: "Japan",
    models: [
      okCar(
        "Nissan",
        "Micra (all generations)",
        "Hatchback",
        5,
        "Reliable 5-seater Japanese supermini.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Nissan",
        "Juke",
        "Crossover",
        5,
        "Iconic 5-seater crossover with motorcycle-tank centre console.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Nissan",
        "Qashqai (5-Seater)",
        "SUV",
        5,
        "The UK’s best-selling family crossover with deep boot luggage board.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Nissan",
        "Qashqai+2 (7-Seater)",
        7,
        "Extended 7-seater version of the Qashqai."
      ),
      okCar(
        "Nissan",
        "X-Trail (5-Seater)",
        "SUV",
        5,
        "Spacious 5-seater family SUV.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Nissan",
        "X-Trail (7-Seater)",
        7,
        "X-Trail with third-row seating (7 seats)."
      ),
      okCar(
        "Nissan",
        "Ariya (Electric)",
        "SUV",
        5,
        "Luxury electric 5-seater SUV with motorised sliding centre console.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Nissan",
        "Leaf (Electric)",
        "Hatchback",
        5,
        "Pioneering electric 5-seater hatchback.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Nissan",
        "Note / Almera / Primera",
        "Hatchback",
        5,
        "Classic practical family cars.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Nissan",
        "350Z / 370Z / Z",
        "Coupe / Sports",
        2,
        "Rear-wheel-drive 2-seater sports coupe with triple centre gauges.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Nissan",
        "GT-R (Skyline / R35)",
        "Coupe / Sports",
        4,
        "Legendary all-wheel-drive supercar.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Nissan",
        "Navara (Double Cab)",
        "Pickup",
        5,
        "5-seater pickup truck—passenger interior cabin only.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Nissan",
        "Pathfinder (7-Seater)",
        7,
        "Heavy-duty 7-seater SUV."
      ),
      overFiveSeats(
        "Nissan",
        "Elgrand / Serena (7–8 Seater)",
        8,
        "Import Japanese people carrier with 7 or 8 seats."
      ),
      okCar(
        "Nissan",
        "Figaro / Pao / S-Cargo / Cube",
        "City Car",
        4,
        "Iconic retro-futuristic Japanese Pike cars.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "opel",
    name: "Opel",
    popularInUk: true,
    country: "Germany",
    models: [
      okCar(
        "Opel",
        "Corsa",
        "Hatchback",
        5,
        "European sister car to the Vauxhall Corsa.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Opel",
        "Astra",
        "Hatchback",
        5,
        "European 5-seater family hatchback or Sports Tourer.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Opel",
        "Mokka / Crossland / Grandland",
        "SUV",
        5,
        "5-seater German crossovers with Pure Panel digital screens.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Opel",
        "Insignia",
        "Saloon",
        5,
        "Large executive saloon or estate.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Opel",
        "Manta / Calibra / GT",
        "Coupe / Sports",
        4,
        "Classic sports coupes.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Opel",
        "Zafira (7-Seater)",
        7,
        "7-seater MPV with Flex7 folding seat system."
      ),
    ],
  },
  {
    id: "pagani",
    name: "Pagani",
    popularInUk: false,
    country: "Italy",
    models: [
      okCar(
        "Pagani",
        "Zonda (C12 / F / Cinque / Revolucion)",
        "Coupe / Sports",
        2,
        "Exquisite 2-seater hypercar with titanium carbon, exposed gear linkage, and leather luggage.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Pagani",
        "Huayra (Coupe / Roadster / BC)",
        "Coupe / Sports",
        2,
        "V12 twin-turbo 2-seater hypercar with mechanical timepiece controls.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Pagani",
        "Utopia",
        "Coupe / Sports",
        2,
        "Pure analogue 2-seater hypercar with open-gated manual gear shifter.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "peugeot",
    name: "Peugeot",
    popularInUk: true,
    country: "France",
    models: [
      okCar(
        "Peugeot",
        "108 / 107 / 106",
        "City Car",
        4,
        "Compact French city hatchbacks.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Peugeot",
        "208 / e-208",
        "Hatchback",
        5,
        "Stylish 5-door hatchback with 3D i-Cockpit and small steering wheel.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Peugeot",
        "2008 / e-2008",
        "Crossover",
        5,
        "Popular 5-seater compact crossover with piano toggle keys.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Peugeot",
        "308 / 308 SW",
        "Hatchback",
        5,
        "Family hatchback or estate with customisable i-Toggles.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Peugeot",
        "3008",
        "SUV",
        5,
        "5-seater SUV with curved panoramic 21-inch screen.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Peugeot",
        "408",
        "Saloon",
        5,
        "Dynamic fastback crossover with elevated seating.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Peugeot",
        "508 / 508 SW / PSE",
        "Saloon",
        5,
        "Executive saloon or estate with frameless doors.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Peugeot",
        "RCZ",
        "Coupe / Sports",
        4,
        "Sports coupe with distinctive double-bubble roof.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Peugeot",
        "205 / 206 / 207 / 306 / 406 (Classic)",
        "Hatchback",
        5,
        "Classic French icons and GTi models.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Peugeot",
        "5008 (7-Seater)",
        7,
        "Large 7-seater SUV with 3 rows of individual seats."
      ),
      overFiveSeats(
        "Peugeot",
        "Rifter / Traveller (7–8 Seater)",
        8,
        "Passenger van with 7 or 8 seats."
      ),
    ],
  },
  {
    id: "polestar",
    name: "Polestar",
    popularInUk: true,
    country: "Sweden",
    models: [
      okCar(
        "Polestar",
        "Polestar 1",
        "Coupe / Sports",
        4,
        "Hand-built carbon hybrid grand tourer with crystal gearshift.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Polestar",
        "Polestar 2",
        "Hatchback",
        5,
        "All-electric 5-seater fastback with vegan WeaveTech upholstery and frameless mirrors.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Polestar",
        "Polestar 3",
        "SUV",
        5,
        "Luxury electric 5-seater performance SUV.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Polestar",
        "Polestar 4",
        "SUV",
        5,
        "Aerodynamic coupe SUV with digital rear-view mirror (no rear window).",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "porsche",
    name: "Porsche",
    popularInUk: true,
    country: "Germany",
    models: [
      okCar(
        "Porsche",
        "911 (all generations 992, 991, 997, 996, 993, 964, Classic)",
        "Coupe / Sports",
        4,
        "Iconic rear-engine 2+2 sports car with 5 dashboard dials.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Porsche",
        "718 Boxster / Cayman (inc. GT4 / Spyder)",
        "Coupe / Sports",
        2,
        "Mid-engine 2-seater sports roadster or coupe with front and rear luggage bays.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Porsche",
        "Macan / Macan Electric",
        "SUV",
        5,
        "Compact luxury 5-seater sports SUV.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Porsche",
        "Cayenne / Cayenne Coupe",
        "SUV",
        5,
        "Full-sized luxury 5-seater performance SUV.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Porsche",
        "Panamera / Sport Turismo",
        "Saloon",
        5,
        "Executive luxury sports saloon or shooting brake.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Porsche",
        "Taycan / Cross Turismo",
        "Saloon",
        5,
        "All-electric 5-seater sports saloon or rugged estate with curved digital cluster.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Porsche",
        "Carrera GT / 918 Spyder / 959",
        "Coupe / Sports",
        2,
        "Legendary 2-seater hypercars.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Porsche",
        "924 / 944 / 968 / 928",
        "Coupe / Sports",
        4,
        "Classic front-engine transaxle Porsche sports cars.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "renault",
    name: "Renault",
    popularInUk: true,
    country: "France",
    models: [
      okCar(
        "Renault",
        "Clio (all generations)",
        "Hatchback",
        5,
        "UK favourite 5-seater supermini.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Renault",
        "Captur",
        "Crossover",
        5,
        "Compact 5-seater crossover with sliding rear bench seat and drawer glovebox.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Renault",
        "Megane / Megane E-Tech EV",
        "Hatchback",
        5,
        "Family hatchback or electric crossover with OpenR link screen.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Renault",
        "Scenic E-Tech (5-Seater Electric)",
        "SUV",
        5,
        "European Car of the Year 5-seater electric SUV with Solarbay opacifying glass roof.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Renault",
        "Austral / Symbioz / Rafale",
        "SUV",
        5,
        "Modern 5-seater hybrid SUVs with aircraft-style gear palm rest.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Renault",
        "Zoe",
        "Hatchback",
        5,
        "Electric 5-door supermini with recycled fabric interior.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Renault",
        "Twingo",
        "City Car",
        4,
        "Rear-engine compact city car with tight turning circle.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Renault",
        "Renault 5 (Classic & New E-Tech)",
        "Hatchback",
        5,
        "Chic retro electric city car with padded denim seats.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Renault",
        "Kadjar / Koleos (5-Seater)",
        "SUV",
        5,
        "Practical 5-seater family SUV.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Renault",
        "Avantime / Vel Satis",
        "Coupe / Sports",
        4,
        "Pioneering avant-garde French luxury grand tourers.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Renault",
        "Grand Scenic (7-Seater)",
        7,
        "7-seater family MPV with 3 rows of seats."
      ),
      overFiveSeats(
        "Renault",
        "Espace (Classic 7-Seater)",
        7,
        "The original 7-seater people carrier."
      ),
      overFiveSeats(
        "Renault",
        "Trafic Passenger (8–9 Seater)",
        8,
        "Passenger minibus van with 8+ seats."
      ),
    ],
  },
  {
    id: "rimac",
    name: "Rimac",
    popularInUk: false,
    country: "Croatia",
    models: [
      okCar(
        "Rimac",
        "Nevera",
        "Coupe / Sports",
        2,
        "All-electric 2-seater hypercar with billet aluminium rotary controls.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Rimac",
        "Concept_One",
        "Coupe / Sports",
        2,
        "Groundbreaking electric 2-seater supercar.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "rivian",
    name: "Rivian",
    popularInUk: false,
    country: "USA",
    models: [
      okCar(
        "Rivian",
        "R1T (Electric Pickup)",
        "Pickup",
        5,
        "5-seater electric adventure pickup—interior passenger cabin only (Gear Tunnel separate).",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Rivian",
        "R1S (7-Seater SUV)",
        7,
        "3-row electric SUV with 7 seats."
      ),
      okCar(
        "Rivian",
        "R2 (Upcoming 5-Seater)",
        "SUV",
        5,
        "Mid-sized 5-seater electric SUV.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "rolls-royce",
    name: "Rolls-Royce",
    popularInUk: true,
    country: "UK",
    models: [
      okCar(
        "Rolls-Royce",
        "Ghost",
        "Saloon",
        5,
        "Handmade British luxury saloon with Starlight Headliner and lambswool overmats.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Rolls-Royce",
        "Phantom (all generations)",
        "Saloon",
        5,
        "The pinnacle luxury saloon with The Gallery glass dashboard.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Rolls-Royce",
        "Wraith / Dawn",
        "Coupe / Sports",
        4,
        "Luxury British grand coupe or convertible with rear-hinged coach doors.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Rolls-Royce",
        "Cullinan (5-Seater)",
        "SUV",
        5,
        "Full-sized luxury 5-seater SUV.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Rolls-Royce",
        "Spectre (Electric)",
        "Coupe / Sports",
        4,
        "All-electric luxury super-coupe with illuminated door panels.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Rolls-Royce",
        "Silver Shadow / Spirit / Cloud",
        "Saloon",
        5,
        "Historic British luxury saloons.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "rover",
    name: "Rover",
    popularInUk: true,
    country: "UK",
    models: [
      okCar(
        "Rover",
        "Rover 75 / 75 Tourer",
        "Saloon",
        5,
        "Classic British luxury saloon with cream oval dials and real wood veneer.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Rover",
        "Rover 25 / Streetwise / 200",
        "Hatchback",
        5,
        "British 5-door superminis and rugged urban crossovers.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Rover",
        "Rover 45 / 400",
        "Saloon",
        5,
        "Family saloons and hatchbacks.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Rover",
        "Rover 600 / 800",
        "Saloon",
        5,
        "Executive British saloons.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Rover",
        "Rover P5B / P6",
        "Saloon",
        5,
        "Classic British V8 ministerial cruisers.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Rover",
        "SD1 (3500 / V8)",
        "Hatchback",
        5,
        "1970s hatchback grand tourer inspired by Ferrari Daytona.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "saab",
    name: "Saab",
    popularInUk: true,
    country: "Sweden",
    models: [
      okCar(
        "Saab",
        "9-3 (Saloon, SportCombi, Convertible)",
        "Saloon",
        5,
        "Swedish executive car with aviation-inspired dash and Night Panel button.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Saab",
        "9-5 (Saloon & Estate)",
        "Estate",
        5,
        "Renowned for comfortable orthopaedic seats and immense estate boot.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Saab",
        "900 (Classic Turbo & NG)",
        "Hatchback",
        5,
        "Legendary Swedish hatchback with curved windscreen and central ignition key.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Saab",
        "9000",
        "Saloon",
        5,
        "Spacious 1980s/1990s executive saloon or hatchback.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Saab",
        "9-4X / 9-7X",
        "SUV",
        5,
        "Rare Swedish-designed SUVs.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "seat",
    name: "SEAT",
    popularInUk: true,
    country: "Spain",
    models: [
      okCar(
        "SEAT",
        "Ibiza",
        "Hatchback",
        5,
        "Fun 5-seater Spanish supermini with clean, modern cabin.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "SEAT",
        "Leon / Leon Estate",
        "Hatchback",
        5,
        "Popular 5-seater family hatchback or estate.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "SEAT",
        "Arona",
        "Crossover",
        5,
        "Compact 5-seater urban crossover.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "SEAT",
        "Ateca",
        "SUV",
        5,
        "Family 5-seater SUV.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "SEAT",
        "Mii / Mii electric",
        "City Car",
        4,
        "Compact city car.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "SEAT",
        "Toledo / Exeo",
        "Saloon",
        5,
        "Family saloons and estates.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "SEAT",
        "Tarraco (7-Seater)",
        7,
        "Large 7-seater SUV with 3 rows of seats."
      ),
      overFiveSeats(
        "SEAT",
        "Alhambra (7-Seater)",
        7,
        "7-seater family MPV with sliding side doors."
      ),
    ],
  },
  {
    id: "skoda",
    name: "Skoda",
    popularInUk: true,
    country: "Czech Republic",
    models: [
      okCar(
        "Skoda",
        "Fabia / Fabia Estate",
        "Hatchback",
        5,
        "Roomy 5-seater supermini with umbrella in the driver door.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Skoda",
        "Scala",
        "Hatchback",
        5,
        "Spacious family hatchback with large boot.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Skoda",
        "Octavia / Octavia Estate (all gens & vRS)",
        "Hatchback",
        5,
        "Class-leading luggage space in an executive hatchback or estate.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Skoda",
        "Superb / Superb Estate",
        "Saloon",
        5,
        "Massive limousine-like rear legroom and huge boot.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Skoda",
        "Kamiq",
        "Crossover",
        5,
        "Compact 5-seater family crossover.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Skoda",
        "Karoq",
        "SUV",
        5,
        "Mid-sized 5-seater SUV with VarioFlex removable rear seats.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Skoda",
        "Enyaq / Enyaq Coupe",
        "SUV",
        5,
        "All-electric 5-seater SUV with eco-suite leather or fabric interior.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Skoda",
        "Elroq (Electric SUV)",
        "SUV",
        5,
        "Compact 5-seater electric SUV with Modern Solid design.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Skoda",
        "Citigo / Citigo-e iV",
        "City Car",
        4,
        "Compact city car.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Skoda",
        "Yeti",
        "Crossover",
        5,
        "Cult-classic practical boxy 5-seater crossover.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Skoda",
        "Kodiaq (5-Seater)",
        "SUV",
        5,
        "5-seater configuration of the Kodiaq SUV.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Skoda",
        "Kodiaq (7-Seater)",
        7,
        "Kodiaq with optional 3rd row 7-seater package."
      ),
    ],
  },
  {
    id: "smart",
    name: "Smart",
    popularInUk: true,
    country: "Germany / China",
    models: [
      okCar(
        "Smart",
        "Fortwo / EQ Fortwo",
        "City Car",
        2,
        "Tiny 2-seater city icon with rear engine and colourful cloth dash.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Smart",
        "Forfour / EQ Forfour",
        "City Car",
        4,
        "4-seater city car with rear passenger doors that open 85 degrees.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Smart",
        "Roadster / Roadster-Coupe",
        "Convertible",
        2,
        "Fun 2-seater sports roadster.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Smart",
        "#1 (Hashtag One)",
        "Crossover",
        5,
        "All-electric 5-seater compact crossover with floating centre console.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Smart",
        "#3 (Hashtag Three)",
        "SUV",
        5,
        "Electric 5-seater coupe SUV.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Smart",
        "#5 (Hashtag Five)",
        "SUV",
        5,
        "Mid-sized 5-seater electric SUV.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "ssangyong-kgm",
    name: "SsangYong / KGM",
    popularInUk: true,
    country: "South Korea",
    models: [
      okCar(
        "SsangYong / KGM",
        "Tivoli",
        "Crossover",
        5,
        "Compact 5-seater Korean crossover.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "SsangYong / KGM",
        "Korando / Korando e-Motion",
        "SUV",
        5,
        "Mid-sized 5-seater family SUV with infinity mood lighting.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "SsangYong / KGM",
        "Torres / Torres EVX",
        "SUV",
        5,
        "Rugged 5-seater SUV with adventure styling.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "SsangYong / KGM",
        "Musso (Double Cab)",
        "Pickup",
        5,
        "5-seater pickup truck—passenger cabin only.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "SsangYong / KGM",
        "Rexton (5-Seater)",
        "SUV",
        5,
        "5-seater heavy-duty 4x4.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "SsangYong / KGM",
        "Rexton (7-Seater)",
        7,
        "3-row 7-seater SUV."
      ),
      overFiveSeats(
        "SsangYong / KGM",
        "Rodius / Turismo (7–11 Seater)",
        7,
        "Multi-row passenger vehicle with 7 or more seats."
      ),
    ],
  },
  {
    id: "subaru",
    name: "Subaru",
    popularInUk: true,
    country: "Japan",
    models: [
      okCar(
        "Subaru",
        "Impreza / WRX / WRX STi",
        "Saloon",
        5,
        "Rally-bred all-wheel-drive saloon or hatchback.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Subaru",
        "XV / Crosstrek",
        "Crossover",
        5,
        "Rugged 5-seater all-wheel-drive crossover.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Subaru",
        "Forester",
        "SUV",
        5,
        "Family 5-seater 4x4 with commanding glass area.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Subaru",
        "Outback / Legacy",
        "Estate",
        5,
        "All-weather estate with durable wipe-clean surfaces.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Subaru",
        "BRZ",
        "Coupe / Sports",
        4,
        "2+2 rear-wheel-drive sports coupe with boxer engine.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Subaru",
        "Solterra (Electric SUV)",
        "SUV",
        5,
        "All-electric 5-seater 4x4 SUV.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Subaru",
        "Tribeca / Exiga (7-Seater)",
        7,
        "7-seater family crossover."
      ),
    ],
  },
  {
    id: "suzuki",
    name: "Suzuki",
    popularInUk: true,
    country: "Japan",
    models: [
      okCar(
        "Suzuki",
        "Swift / Swift Sport",
        "Hatchback",
        5,
        "Fun, lightweight 5-seater Japanese supermini.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Suzuki",
        "Ignis",
        "City Car",
        4,
        "Ultra-compact 4-seater micro-SUV.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Suzuki",
        "Vitara / Grand Vitara (5-Seater)",
        "SUV",
        5,
        "Popular 5-seater compact SUV.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Suzuki",
        "S-Cross",
        "Crossover",
        5,
        "Family 5-seater crossover with double-sliding panoramic sunroof.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Suzuki",
        "Jimny (4-Seater Passenger)",
        "SUV",
        4,
        "Cult 4-seater Japanese off-roader with vertical dashboard and screw head accents.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Suzuki",
        "Alto / Celerio / Splash",
        "City Car",
        4,
        "Economical city cars.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Suzuki",
        "Swace (Estate)",
        "Estate",
        5,
        "Hybrid 5-seater family estate.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Suzuki",
        "Across",
        "SUV",
        5,
        "Plug-in hybrid 5-seater SUV.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Suzuki",
        "Grand Vitara XL-7 (7-Seater)",
        7,
        "7-seater extended Vitara with 3 rows."
      ),
    ],
  },
  {
    id: "tesla",
    name: "Tesla",
    popularInUk: true,
    country: "USA",
    models: [
      okCar(
        "Tesla",
        "Model 3",
        "Saloon",
        5,
        "UK’s most popular electric executive saloon with clean minimalist cabin and centre touchscreen.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Tesla",
        "Model Y (5-Seater)",
        "SUV",
        5,
        "UK top-selling 5-seater electric SUV with expansive all-glass roof and massive sub-trunk.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Tesla",
        "Model Y (7-Seater with 3rd row)",
        7,
        "Model Y fitted with the third-row 7-seater option."
      ),
      okCar(
        "Tesla",
        "Model S",
        "Saloon",
        5,
        "High-performance 5-seater luxury liftback with yoke or steering wheel and rear display.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Tesla",
        "Model X (6–7 Seater)",
        7,
        "Falcon-wing door electric SUV with 6 or 7 seats."
      ),
      okCar(
        "Tesla",
        "Roadster (Original & New)",
        "Convertible",
        4,
        "Electric sports roadster.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Tesla",
        "Cybertruck",
        "Pickup",
        5,
        "Stainless-steel 5-seater electric pickup—interior cabin only.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "toyota",
    name: "Toyota",
    popularInUk: true,
    country: "Japan",
    models: [
      okCar(
        "Toyota",
        "Yaris / Yaris Cross",
        "Hatchback",
        5,
        "UK top-selling hybrid supermini or crossover with durable fabric cabin.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Toyota",
        "GR Yaris",
        "Hatchback",
        4,
        "Rally homologation hot-hatch with 4 seats and sports steering wheel.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Toyota",
        "Aygo / Aygo X",
        "City Car",
        4,
        "Compact 4-seater city hatchback with canvas roof option.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Toyota",
        "Corolla / Auris (Hatch & Touring Sports)",
        "Hatchback",
        5,
        "The world’s best-selling car nameplate—comfortable 5-seater family car.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Toyota",
        "C-HR",
        "Crossover",
        5,
        "Futuristic 5-seater coupe crossover with diamond-pattern roof lining.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Toyota",
        "RAV4",
        "SUV",
        5,
        "5-seater family SUV with large boot and rubberised climate dials.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Toyota",
        "Prius",
        "Hatchback",
        5,
        "Hybrid pioneer with aerodynamic 5-seater cabin.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Toyota",
        "bZ4X (Electric)",
        "SUV",
        5,
        "All-electric 5-seater SUV.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Toyota",
        "Camry / Avensis",
        "Saloon",
        5,
        "Reliable Japanese executive saloons.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Toyota",
        "GR Supra / GT86",
        "Coupe / Sports",
        2,
        "Rear-wheel-drive 2-seater sports coupes.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Toyota",
        "Hilux (Double Cab)",
        "Pickup",
        5,
        "5-seater pickup truck—interior cabin only.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Toyota",
        "Land Cruiser (5-Seater)",
        "SUV",
        5,
        "Heavy-duty 5-seater Japanese 4x4.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Toyota",
        "Land Cruiser (7-Seater)",
        7,
        "Land Cruiser equipped with 3 rows (7 seats)."
      ),
      overFiveSeats(
        "Toyota",
        "Highlander (7-Seater)",
        7,
        "Large 7-seater hybrid SUV with 3 seating rows."
      ),
      overFiveSeats(
        "Toyota",
        "Previa / Verso / Prius+ (7-Seater)",
        7,
        "Family people carriers with 7 seats."
      ),
      overFiveSeats(
        "Toyota",
        "Proace Verso (7–9 Seater)",
        8,
        "Van-based passenger carrier with 7 to 9 seats."
      ),
    ],
  },
  {
    id: "triumph",
    name: "Triumph",
    popularInUk: true,
    country: "UK",
    models: [
      okCar(
        "Triumph",
        "Spitfire / GT6",
        "Convertible",
        2,
        "Classic 2-seater British sports roadster with tilt-forward bonnet.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Triumph",
        "TR6 / TR7 / TR8 / TR4 / TR5",
        "Convertible",
        2,
        "Iconic British TR series roadsters.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Triumph",
        "Stag",
        "Convertible",
        4,
        "V8-powered 4-seater grand tourer with T-bar rollover hoop.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Triumph",
        "Herald / Vitesse / Dolomite Sprint",
        "Saloon",
        4,
        "Classic British sports saloons with wooden dashboard.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "tvr",
    name: "TVR",
    popularInUk: true,
    country: "UK",
    models: [
      okCar(
        "TVR",
        "Griffith / Chimaera",
        "Convertible",
        2,
        "Handcrafted V8 Blackpool roadster with turned-aluminium dials.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "TVR",
        "Cerbera",
        "Coupe / Sports",
        4,
        "High-power 2+2 sports coupe with clock under the steering column.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "TVR",
        "Tuscan / Sagaris / Tamora",
        "Coupe / Sports",
        2,
        "Iconic British sports cars with brass switchgear and sculpted panels.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "vauxhall",
    name: "Vauxhall",
    popularInUk: true,
    country: "UK",
    models: [
      okCar(
        "Vauxhall",
        "Corsa / Corsa-e",
        "Hatchback",
        5,
        "UK top-selling 5-door hatchback with easy-clean cabin.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Vauxhall",
        "Astra / Astra Electric / Sports Tourer",
        "Hatchback",
        5,
        "Family hatchback or estate with Pure Panel digital screens.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Vauxhall",
        "Mokka / Mokka-e",
        "Crossover",
        5,
        "Bold compact 5-seater crossover with Vizor front styling.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Vauxhall",
        "Crossland / Grandland",
        "SUV",
        5,
        "Spacious 5-seater family SUV with ergonomic AGR seats.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Vauxhall",
        "Insignia / Insignia Sports Tourer",
        "Saloon",
        5,
        "Long executive saloon or estate with massive boot.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Vauxhall",
        "Adam / Viva",
        "City Car",
        4,
        "Compact 4-seater city car.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Vauxhall",
        "Vectra / Cavalier / Carlton / Senator",
        "Saloon",
        5,
        "Classic British family saloons.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Vauxhall",
        "Meriva (5-Seater)",
        "5-Seater MPV",
        5,
        "5-seater compact MPV with FlexDoors.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Vauxhall",
        "Frontera (5-Seater)",
        "SUV",
        5,
        "All-new affordable 5-seater family SUV.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Vauxhall",
        "Calibra / Tigra",
        "Coupe / Sports",
        4,
        "Classic sports coupes and convertibles.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Vauxhall",
        "Zafira / Zafira Tourer (7-Seater)",
        7,
        "Popular 7-seater MPV with 3 rows of seats."
      ),
      overFiveSeats(
        "Vauxhall",
        "Vivaro Life / Combo Life (7–9 Seater)",
        8,
        "Passenger van-based carrier with 7 to 9 seats."
      ),
    ],
  },
  {
    id: "volkswagen",
    name: "Volkswagen (VW)",
    popularInUk: true,
    country: "Germany",
    models: [
      okCar(
        "Volkswagen (VW)",
        "Golf (all generations Mk1–Mk8.5, GTI, R, Estate)",
        "Hatchback",
        5,
        "The gold standard 5-door family hatchback with iconic tartan or leather seats.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Volkswagen (VW)",
        "Polo (all generations & GTI)",
        "Hatchback",
        5,
        "Popular 5-seater supermini.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Volkswagen (VW)",
        "Up! / e-Up! / Up! GTI",
        "City Car",
        4,
        "Clever 4-seater city hatchback.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Volkswagen (VW)",
        "T-Roc / T-Roc Cabriolet",
        "Crossover",
        5,
        "UK favourite 5-seater compact crossover.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Volkswagen (VW)",
        "T-Cross / Taigo",
        "Crossover",
        5,
        "Compact 5-seater urban crossovers.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Volkswagen (VW)",
        "Tiguan (5-Seater)",
        "SUV",
        5,
        "Best-selling 5-seater family SUV with sliding rear seats.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Volkswagen (VW)",
        "Tiguan Allspace (7-Seater)",
        7,
        "Extended 7-seater Tiguan with 3 rows of seats."
      ),
      okCar(
        "Volkswagen (VW)",
        "Touareg",
        "SUV",
        5,
        "Flagship luxury 5-seater SUV with Innovision Cockpit.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Volkswagen (VW)",
        "Passat / Passat Estate",
        "Estate",
        5,
        "Executive saloon or estate with cavernous boot.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Volkswagen (VW)",
        "Arteon / Arteon Shooting Brake",
        "Saloon",
        5,
        "Sleek grand fastback coupe with frameless windows.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Volkswagen (VW)",
        "Beetle (Classic & New Beetle)",
        "Hatchback",
        4,
        "The iconic shape of motoring history with bud vase and glovebox.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Volkswagen (VW)",
        "Scirocco / Corrado / Karmann Ghia",
        "Coupe / Sports",
        4,
        "Classic sports coupes with deep rear buckets.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Volkswagen (VW)",
        "ID.3",
        "Hatchback",
        5,
        "All-electric 5-seater hatchback with light bar and open cabin.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Volkswagen (VW)",
        "ID.4 / ID.5",
        "SUV",
        5,
        "All-electric 5-seater family SUVs.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Volkswagen (VW)",
        "ID.7 / ID.7 Tourer",
        "Saloon",
        5,
        "Flagship electric executive saloon or estate with augmented reality HUD.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Volkswagen (VW)",
        "ID. Buzz (5-Seater)",
        "5-Seater MPV",
        5,
        "Retro-inspired 5-seater electric bus with flat floor.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Volkswagen (VW)",
        "ID. Buzz LWB (7-Seater)",
        7,
        "Extended 7-seater version of the ID. Buzz."
      ),
      overFiveSeats(
        "Volkswagen (VW)",
        "Touran (7-Seater)",
        7,
        "7-seater compact MPV with 3 individual middle seats and 2 rear seats."
      ),
      overFiveSeats(
        "Volkswagen (VW)",
        "Sharan (7-Seater)",
        7,
        "Full-sized 7-seater family MPV with sliding side doors."
      ),
      overFiveSeats(
        "Volkswagen (VW)",
        "Caravelle / Multivan (7–8 Seater)",
        7,
        "Passenger van with 7 or 8 seats."
      ),
    ],
  },
  {
    id: "volvo",
    name: "Volvo",
    popularInUk: true,
    country: "Sweden",
    models: [
      okCar(
        "Volvo",
        "V40 / V40 Cross Country",
        "Hatchback",
        5,
        "Compact 5-door hatchback with floating centre console.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Volvo",
        "V60 / V60 Cross Country",
        "Estate",
        5,
        "Mid-sized Scandinavian estate with driftwood decor and Google built-in.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Volvo",
        "V90 / V90 Cross Country",
        "Estate",
        5,
        "Full-sized luxury Scandinavian estate with massive load bay.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Volvo",
        "S60 / S90",
        "Saloon",
        5,
        "Executive luxury saloons with relaxing Swedish seats.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Volvo",
        "XC40 / EX40 (Electric & Hybrid)",
        "SUV",
        5,
        "UK favourite 5-seater compact luxury SUV with door card storage that fits laptops.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Volvo",
        "EX30 (Electric)",
        "Crossover",
        5,
        "Minimalist electric 5-seater crossover with central soundbar.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Volvo",
        "C40 / EC40",
        "Crossover",
        5,
        "Coupe-styled 5-seater electric crossover.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Volvo",
        "XC60",
        "SUV",
        5,
        "Mid-sized 5-seater luxury SUV with crystal Orrefors gear lever.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Volvo",
        "240 / 740 / 850 / 940 (Classic Estates)",
        "Estate",
        5,
        "Iconic indestructible boxy Swedish estates.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Volvo",
        "C30 / C70",
        "Hatchback",
        4,
        "Glass-tailgate 4-seater coupe or folding hardtop convertible.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Volvo",
        "XC90 (7-Seater)",
        7,
        "Flagship 7-seater luxury Scandinavian SUV with 3 rows of seats."
      ),
      overFiveSeats(
        "Volvo",
        "EX90 (7-Seater Electric)",
        7,
        "Flagship all-electric 7-seater SUV."
      ),
      overFiveSeats(
        "Volvo",
        "EM90 (Luxury MPV)",
        6,
        "Six-seater luxury Scandinavian lounge people carrier."
      ),
    ],
  },
  {
    id: "zeekr",
    name: "Zeekr",
    popularInUk: false,
    country: "China",
    models: [
      okCar(
        "Zeekr",
        "001",
        "Saloon",
        5,
        "Luxury electric shooting brake with high-performance cabin.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Zeekr",
        "X",
        "Crossover",
        5,
        "Urban electric 5-seater crossover with sliding screen and clean console.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Zeekr",
        "009 (Luxury MPV)",
        6,
        "Flagship luxury 6-seater multi-purpose vehicle."
      ),
    ],
  },
  {
    id: "autobianchi",
    name: "Autobianchi",
    popularInUk: false,
    country: "Italy",
    models: [
      okCar(
        "Autobianchi",
        "A112 / Abarth",
        "City Car",
        4,
        "Classic Italian pocket supermini with sporty interior.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Autobianchi",
        "Y10",
        "City Car",
        4,
        "Aerodynamic Italian city car with black rear tailgate.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Autobianchi",
        "Bianchina",
        "City Car",
        4,
        "Vintage Fiat 500 based Italian jewel.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "borgward",
    name: "Borgward",
    popularInUk: false,
    country: "Germany",
    models: [
      okCar(
        "Borgward",
        "Isabella (Coupe & Saloon)",
        "Coupe / Sports",
        4,
        "1950s German luxury classic with chrome-trimmed cabin.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Borgward",
        "BX7 (5-Seater)",
        "SUV",
        5,
        "Modern 5-seater luxury SUV.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Borgward",
        "BX7 (7-Seater)",
        7,
        "7-seater SUV with 3 rows of seats."
      ),
    ],
  },
  {
    id: "bristol",
    name: "Bristol",
    popularInUk: true,
    country: "UK",
    models: [
      okCar(
        "Bristol",
        "Blenheim / 411 / Brigand",
        "Saloon",
        4,
        "Hand-crafted British luxury grand tourer with Connolly leather and spare wheel in front wing.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Bristol",
        "Fighter",
        "Coupe / Sports",
        2,
        "V10-powered gullwing British supercar.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "datsun",
    name: "Datsun",
    popularInUk: true,
    country: "Japan",
    models: [
      okCar(
        "Datsun",
        "240Z / 260Z / 280Z (Fairlady)",
        "Coupe / Sports",
        2,
        "Iconic 1970s Japanese 2-seater sports coupe with deep dashboard dials.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Datsun",
        "510 (1600)",
        "Saloon",
        5,
        "Legendary rear-wheel-drive Japanese saloon.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Datsun",
        "Cherry / Sunny / Bluebird",
        "Hatchback",
        5,
        "Historic 1970s and 1980s family cars.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "de-tomaso",
    name: "De Tomaso",
    popularInUk: false,
    country: "Italy",
    models: [
      okCar(
        "De Tomaso",
        "Pantera (GTS / GT5)",
        "Coupe / Sports",
        2,
        "Ford V8-powered mid-engine Italian supercar with gated manual gearbox.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "De Tomaso",
        "Mangusta",
        "Coupe / Sports",
        2,
        "Ghia-designed 2-seater Italian sports icon.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "De Tomaso",
        "P72",
        "Coupe / Sports",
        2,
        "Modern retro-classic hypercar with copper and diamond-quilted interior.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "geo",
    name: "Geo",
    popularInUk: false,
    country: "USA",
    models: [
      okCar(
        "Geo",
        "Metro",
        "City Car",
        4,
        "High-economy 1990s compact hatchback.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Geo",
        "Tracker",
        "SUV",
        4,
        "Compact 4-seater convertible 4x4.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Geo",
        "Prizm / Storm",
        "Saloon",
        5,
        "Japanese-engineered American compacts.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "ginetta",
    name: "Ginetta",
    popularInUk: true,
    country: "UK",
    models: [
      okCar(
        "Ginetta",
        "G40 / G55 / G60",
        "Coupe / Sports",
        2,
        "Lightweight British track sports cars with race bucket seats.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Ginetta",
        "G15 / G4 (Classic)",
        "Coupe / Sports",
        2,
        "Historic British lightweight sports roadsters.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "hillman",
    name: "Hillman",
    popularInUk: true,
    country: "UK",
    models: [
      okCar(
        "Hillman",
        "Imp",
        "City Car",
        4,
        "Classic rear-engine Scottish-built economy car with opening rear window.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Hillman",
        "Hunter / Avenger / Minx",
        "Saloon",
        5,
        "Famous Rootes Group British family saloons.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "holden",
    name: "Holden",
    popularInUk: true,
    country: "Australia",
    models: [
      okCar(
        "Holden",
        "Commodore (Saloon, Sportwagon, Ute)",
        "Saloon",
        5,
        "V8 Australian executive saloon and estate.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Holden",
        "Monaro / VXR8",
        "Coupe / Sports",
        4,
        "Iconic Australian muscle car imported to the UK by Vauxhall VXR.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Holden",
        "Torana / Kingswood",
        "Saloon",
        5,
        "Classic Australian automotive royalty.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "hummer",
    name: "Hummer",
    popularInUk: true,
    country: "USA",
    models: [
      okCar(
        "Hummer",
        "H2 / H3 (5-Seater)",
        "SUV",
        5,
        "American heavy-duty 5-seater SUV.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Hummer",
        "Hummer EV (SUV & Pickup)",
        "SUV",
        5,
        "Electric super-truck with modular Sky Panels and lunar surface interior details.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Hummer",
        "H2 (7-Seater with 3rd row)",
        7,
        "H2 equipped with optional third-row 7-seat layout."
      ),
    ],
  },
  {
    id: "innocenti",
    name: "Innocenti",
    popularInUk: false,
    country: "Italy",
    models: [
      okCar(
        "Innocenti",
        "Mini De Tomaso",
        "Hatchback",
        4,
        "Bertone-designed Italian hot hatchback.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Innocenti",
        "Regent / Lambretta",
        "Saloon",
        5,
        "Classic Italian saloon.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "jensen",
    name: "Jensen",
    popularInUk: true,
    country: "UK",
    models: [
      okCar(
        "Jensen",
        "Interceptor (Mk I, II, III)",
        "Coupe / Sports",
        4,
        "Grand tourer with massive wrap-around rear glass dome and leather armchairs.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Jensen",
        "FF (Four-Wheel Drive Classic)",
        "Coupe / Sports",
        4,
        "World’s first production 4WD road car with Dunlop Maxaret anti-lock brakes.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Jensen",
        "Jensen-Healey",
        "Convertible",
        2,
        "Lotus-engine British 2-seater roadster.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "marcos",
    name: "Marcos",
    popularInUk: true,
    country: "UK",
    models: [
      okCar(
        "Marcos",
        "GT / Mantula / Mantis",
        "Coupe / Sports",
        2,
        "Ultra-low British sports coupe where pedals move instead of the seats.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Marcos",
        "TS250 / TSO",
        "Convertible",
        2,
        "V8 British sports convertible.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "mercury",
    name: "Mercury",
    popularInUk: false,
    country: "USA",
    models: [
      okCar(
        "Mercury",
        "Cougar",
        "Coupe / Sports",
        5,
        "Classic muscle car with hidden headlights or 1990s sports coupe.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Mercury",
        "Grand Marquis / Marauder",
        "Saloon",
        5,
        "Full-size body-on-frame American V8 cruiser.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Mercury",
        "Capri / Comet",
        "Coupe / Sports",
        4,
        "Classic sports coupes.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "noble",
    name: "Noble",
    popularInUk: true,
    country: "UK",
    models: [
      okCar(
        "Noble",
        "M12 GTO / M400",
        "Coupe / Sports",
        2,
        "Twin-turbo British 2-seater track weapon with racing harnesses.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Noble",
        "M600 / M500",
        "Coupe / Sports",
        2,
        "Carbon-bodied twin-turbo V8 British supercar with missile switch traction control.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "oldsmobile",
    name: "Oldsmobile",
    popularInUk: false,
    country: "USA",
    models: [
      okCar(
        "Oldsmobile",
        "Cutlass / 442",
        "Coupe / Sports",
        5,
        "Iconic American muscle car.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Oldsmobile",
        "Toronado",
        "Coupe / Sports",
        5,
        "Front-wheel-drive 1960s luxury coupe with flat floor.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Oldsmobile",
        "88 / 98 / Custom Cruiser",
        "Saloon",
        5,
        "Classic American chrome cruisers.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Oldsmobile",
        "Silhouette (7-Seater)",
        7,
        "Dustbuster 7-seater minivan."
      ),
    ],
  },
  {
    id: "plymouth",
    name: "Plymouth",
    popularInUk: false,
    country: "USA",
    models: [
      okCar(
        "Plymouth",
        "Barracuda / ‘Cuda",
        "Coupe / Sports",
        4,
        "Famous pony/muscle car with shaker hood and pistol-grip shifter.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Plymouth",
        "Road Runner / Superbird",
        "Coupe / Sports",
        5,
        "NASCAR winged legend with Warner Bros horn beep.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Plymouth",
        "Prowler",
        "Convertible",
        2,
        "Factory hot rod 2-seater with cycle front fenders.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Plymouth",
        "Fury / Belvedere",
        "Saloon",
        5,
        "Classic 1950s finned cruisers.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Plymouth",
        "Voyager (7-Seater)",
        7,
        "Original American 7-passenger minivan."
      ),
    ],
  },
  {
    id: "pontiac",
    name: "Pontiac",
    popularInUk: true,
    country: "USA",
    models: [
      okCar(
        "Pontiac",
        "Firebird / Trans Am (KITT)",
        "Coupe / Sports",
        4,
        "Screaming Chicken muscle legend across all generations.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Pontiac",
        "GTO (The Judge & Modern)",
        "Coupe / Sports",
        5,
        "The original 1964 muscle car icon.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Pontiac",
        "Fiero",
        "Coupe / Sports",
        2,
        "Mid-engine 2-seater sports coupe with headrest speakers.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Pontiac",
        "Solstice",
        "Convertible",
        2,
        "Two-seater rear-wheel-drive roadster.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Pontiac",
        "Grand Prix / Bonneville",
        "Saloon",
        5,
        "Full-size American performance saloons with red instrument illumination.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Pontiac",
        "Aztek",
        "Crossover",
        5,
        "Cult crossover with built-in cooler centre console.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Pontiac",
        "Trans Sport (7-Seater)",
        7,
        "Futuristic 7-passenger minivan."
      ),
    ],
  },
  {
    id: "proton",
    name: "Proton",
    popularInUk: true,
    country: "Malaysia",
    models: [
      okCar(
        "Proton",
        "Saga / Wira / Persona",
        "Saloon",
        5,
        "Malaysian family saloons.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Proton",
        "Satria / Satria GTi",
        "Hatchback",
        5,
        "Hot-hatch tuned with Handling by Lotus and Recaro seats.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Proton",
        "Savvy / Gen-2",
        "Hatchback",
        5,
        "Compact hatchbacks.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Proton",
        "Exora (7-Seater)",
        7,
        "7-seater Malaysian MPV."
      ),
    ],
  },
  {
    id: "radical",
    name: "Radical",
    popularInUk: true,
    country: "UK",
    models: [
      okCar(
        "Radical",
        "SR3 / SR10 / Rapture",
        "Coupe / Sports",
        2,
        "Peterborough-built British road-legal track sports cars with twin composite race seats.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "ram",
    name: "Ram",
    popularInUk: false,
    country: "USA",
    models: [
      okCar(
        "Ram",
        "1500 (Crew Cab 5-Seater)",
        "Pickup",
        5,
        "American full-size pickup truck—luxurious 5-seater passenger cabin only.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Ram",
        "2500 / 3500 (Heavy Duty)",
        "Pickup",
        5,
        "Heavy-duty 5-seater cab.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "reliant",
    name: "Reliant",
    popularInUk: true,
    country: "UK",
    models: [
      okCar(
        "Reliant",
        "Robin / Rialto / Regal (3-Wheeler)",
        "City Car",
        4,
        "Tamworth-built British 3-wheeled icon with fiberglass body.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Reliant",
        "Scimitar GTE / SS1",
        "Estate",
        4,
        "Sporting estate shooting brake once driven by Princess Anne.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Reliant",
        "Kitten",
        "City Car",
        4,
        "4-wheeled compact economy car.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "riley",
    name: "Riley",
    popularInUk: true,
    country: "UK",
    models: [
      okCar(
        "Riley",
        "Elf (Classic Mini variant)",
        "City Car",
        4,
        "Upmarket Mini with extended boot and upright chrome grille.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Riley",
        "Kestrel / 1.5 / RMA",
        "Saloon",
        4,
        "Historic British luxury sports saloons.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "saturn",
    name: "Saturn",
    popularInUk: false,
    country: "USA",
    models: [
      okCar(
        "Saturn",
        "SL2 / SC2 / SW2",
        "Saloon",
        5,
        "Dent-resistant polymer panel American cars.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Saturn",
        "Sky (Roadster)",
        "Convertible",
        2,
        "Two-seater rear-wheel-drive roadster.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Saturn",
        "Vue (5-Seater)",
        "SUV",
        5,
        "Compact 5-seater SUV.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Saturn",
        "Outlook (7–8 Seater)",
        8,
        "Large 3-row crossover with 8 seats."
      ),
    ],
  },
  {
    id: "scion",
    name: "Scion",
    popularInUk: false,
    country: "USA / Japan",
    models: [
      okCar(
        "Scion",
        "xB",
        "Hatchback",
        5,
        "Boxy Japanese youth cruiser with spacious cabin.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Scion",
        "tC",
        "Coupe / Sports",
        5,
        "Sporty 5-seater coupe with panoramic glass roof.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Scion",
        "FR-S",
        "Coupe / Sports",
        4,
        "Rear-wheel-drive 2+2 sports coupe.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Scion",
        "iQ",
        "City Car",
        4,
        "3+1 micro city car.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "simca",
    name: "Simca",
    popularInUk: true,
    country: "France",
    models: [
      okCar(
        "Simca",
        "1000 / Rallye",
        "Saloon",
        4,
        "Rear-engine French rally saloon with bucket seats.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Simca",
        "1100",
        "Hatchback",
        5,
        "Pioneering French family hatchback.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Simca",
        "1307 / 1308 (Chrysler Alpine)",
        "Hatchback",
        5,
        "European Car of the Year 1976.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Simca",
        "Matra Simca Rancho",
        "Crossover",
        5,
        "The forefather of modern lifestyle crossovers with large glasshouse.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "sunbeam",
    name: "Sunbeam",
    popularInUk: true,
    country: "UK",
    models: [
      okCar(
        "Sunbeam",
        "Alpine",
        "Convertible",
        2,
        "Classic British roadster seen in early James Bond Dr. No.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Sunbeam",
        "Tiger (Ford V8)",
        "Convertible",
        2,
        "Carroll Shelby developed V8 British muscle roadster.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Sunbeam",
        "Lotus Sunbeam",
        "Hatchback",
        5,
        "World Rally Championship winning hot-hatch.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Sunbeam",
        "Rapier (Fastback)",
        "Coupe / Sports",
        4,
        "Pillarless British fastback coupe.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "talbot",
    name: "Talbot",
    popularInUk: true,
    country: "UK / France",
    models: [
      okCar(
        "Talbot",
        "Horizon",
        "Hatchback",
        5,
        "European Car of the Year family hatchback.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Talbot",
        "Samba / Samba Cabriolet",
        "City Car",
        4,
        "Compact French/British supermini or Pininfarina convertible.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Talbot",
        "Solara / Tagora",
        "Saloon",
        5,
        "Executive saloons of the 1980s.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Talbot",
        "Matra Murena (3-Seater)",
        "Coupe / Sports",
        3,
        "Mid-engine sports car with 3-abreast seating.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "tata",
    name: "Tata",
    popularInUk: false,
    country: "India",
    models: [
      okCar(
        "Tata",
        "Nexon / Curvv",
        "Crossover",
        5,
        "Popular modern Indian 5-seater crossover.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Tata",
        "Harrier (5-Seater)",
        "SUV",
        5,
        "Land Rover D8 platform based 5-seater SUV.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
      overFiveSeats(
        "Tata",
        "Safari (7-Seater)",
        7,
        "Flagship 7-seater Indian SUV."
      ),
      okCar(
        "Tata",
        "Nano",
        "City Car",
        4,
        "Ultra-compact microcar.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "trabant",
    name: "Trabant",
    popularInUk: false,
    country: "Germany",
    models: [
      okCar(
        "Trabant",
        "601 (Universal Estate & Saloon)",
        "City Car",
        4,
        "East German icon with Duroplast cotton-waste body and column gear lever.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Trabant",
        "1.1",
        "City Car",
        4,
        "Final VW-powered Trabant model.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "venturi",
    name: "Venturi",
    popularInUk: false,
    country: "Monaco / France",
    models: [
      okCar(
        "Venturi",
        "Atlantique (300 / 400 GT)",
        "Coupe / Sports",
        2,
        "Mid-engine French supercar with leather and carbon cockpit.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Venturi",
        "Fetish (Electric Roadster)",
        "Convertible",
        2,
        "Early all-electric sports car.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "wartburg",
    name: "Wartburg",
    popularInUk: false,
    country: "Germany",
    models: [
      okCar(
        "Wartburg",
        "353 (Knight / Tourist)",
        "Saloon",
        5,
        "Classic two-stroke East German family saloon or estate.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Wartburg",
        "311 / 312",
        "Saloon",
        5,
        "1950s curved German classic.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "westfield",
    name: "Westfield",
    popularInUk: true,
    country: "UK",
    models: [
      okCar(
        "Westfield",
        "SEi / Sport 250 / Mega",
        "Coupe / Sports",
        2,
        "Kingswinford-built British lightweight 2-seater sports roadster.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Westfield",
        "XI (Lotus 11 replica)",
        "Convertible",
        2,
        "Curvaceous aerodynamic 2-seater roadster.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "wiesmann",
    name: "Wiesmann",
    popularInUk: false,
    country: "Germany",
    models: [
      okCar(
        "Wiesmann",
        "MF3 / MF4 / MF5",
        "Coupe / Sports",
        2,
        "Handcrafted German sports car with BMW M power and 7 central dials.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Wiesmann",
        "Project Thunderball (Electric)",
        "Convertible",
        2,
        "All-electric luxury roadster.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "wolseley",
    name: "Wolseley",
    popularInUk: true,
    country: "UK",
    models: [
      okCar(
        "Wolseley",
        "Hornet (Classic Mini variant)",
        "City Car",
        4,
        "Upmarket Mini with illuminated grille badge and walnut dash.",
        "120",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Seats wiped and quick-vacuumed","Dashboard, air vents & screen polish"]
      ),
      okCar(
        "Wolseley",
        "1500 / 16/60 / 6/110",
        "Saloon",
        5,
        "Classic Farina-designed British ministerial saloons with real leather.",
        "180",
        ["Microfibre wipe-down with Purdy & Figg natural spray","Deep vacuum of carpets and footwells","Electric seat cleaner pulls out deep stains","Dashboard, air vents & screen polish"]
      ),
    ],
  },
  {
    id: "commercial-vans",
    name: "Vans, Minibuses & Motorhomes (Not Suitable)",
    popularInUk: false,
    country: "Global",
    models: [
      commercialVan(
        "Ford Transit / Transit Custom",
        3,
        "Commercial panel van or crew van (not a domestic passenger car).",
        "Sorry, Bailey does NOT clean commercial vans or campers!",
        "Bailey only cleans private domestic passenger cars with up to 5 seats. Commercial vans, fleet delivery vehicles, panel vans, and motorhomes are not accepted."
      ),
      commercialVan(
        "Mercedes-Benz Sprinter / Vito",
        3,
        "Commercial cargo or crew van.",
        "Sorry, Bailey does NOT clean commercial vans or campers!",
        "Bailey only cleans private domestic passenger cars with up to 5 seats. Commercial vans, fleet delivery vehicles, panel vans, and motorhomes are not accepted."
      ),
      commercialVan(
        "Volkswagen Transporter / Crafter",
        3,
        "Commercial van or camper conversion.",
        "Sorry, Bailey does NOT clean commercial vans or campers!",
        "Bailey only cleans private domestic passenger cars with up to 5 seats. Commercial vans, fleet delivery vehicles, panel vans, and motorhomes are not accepted."
      ),
      commercialVan(
        "Vauxhall Vivaro / Movano",
        3,
        "Medium or large commercial panel van.",
        "Sorry, Bailey does NOT clean commercial vans or campers!",
        "Bailey only cleans private domestic passenger cars with up to 5 seats. Commercial vans, fleet delivery vehicles, panel vans, and motorhomes are not accepted."
      ),
      commercialVan(
        "Renault Trafic / Master",
        3,
        "Commercial logistics van.",
        "Sorry, Bailey does NOT clean commercial vans or campers!",
        "Bailey only cleans private domestic passenger cars with up to 5 seats. Commercial vans, fleet delivery vehicles, panel vans, and motorhomes are not accepted."
      ),
      commercialVan(
        "Peugeot Boxer / Expert",
        3,
        "Commercial van.",
        "Sorry, Bailey does NOT clean commercial vans or campers!",
        "Bailey only cleans private domestic passenger cars with up to 5 seats. Commercial vans, fleet delivery vehicles, panel vans, and motorhomes are not accepted."
      ),
      commercialVan(
        "Fiat Ducato",
        3,
        "Large commercial van or motorhome chassis.",
        "Sorry, Bailey does NOT clean commercial vans or campers!",
        "Bailey only cleans private domestic passenger cars with up to 5 seats. Commercial vans, fleet delivery vehicles, panel vans, and motorhomes are not accepted."
      ),
      commercialVan(
        "Citroën Relay / Dispatch",
        3,
        "Commercial panel van.",
        "Sorry, Bailey does NOT clean commercial vans or campers!",
        "Bailey only cleans private domestic passenger cars with up to 5 seats. Commercial vans, fleet delivery vehicles, panel vans, and motorhomes are not accepted."
      ),
      commercialVan(
        "LDV / Maxus (Deliver 7 / 9)",
        3,
        "Commercial electric or diesel van.",
        "Sorry, Bailey does NOT clean commercial vans or campers!",
        "Bailey only cleans private domestic passenger cars with up to 5 seats. Commercial vans, fleet delivery vehicles, panel vans, and motorhomes are not accepted."
      ),
      commercialVan(
        "Campervan / Motorhome",
        4,
        "Recreational living vehicle (exceeds domestic car interior scope).",
        "Sorry, Bailey does NOT clean commercial vans or campers!",
        "Bailey only cleans private domestic passenger cars with up to 5 seats. Commercial vans, fleet delivery vehicles, panel vans, and motorhomes are not accepted."
      ),
    ],
  },
];
