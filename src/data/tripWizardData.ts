export type WizardServiceType =
  | 'domestic'
  | 'international'
  | 'flight'
  | 'railway';

export interface RegionGuide {
  name: string;
  aliases: string[];
  spots: string[];
  budgetMin: number;
  budgetMax: number;
  budgetNote: string;
}

export const DOMESTIC_REGIONS: RegionGuide[] = [
  {
    name: 'Himachal Pradesh',
    aliases: ['himachal', 'hp', 'manali', 'shimla', 'kasol', 'dharamshala', 'spiti', 'dalhousie', 'kullu'],
    spots: ['Manali', 'Shimla', 'Dharamshala', 'Kasol', 'Spiti Valley', 'Dalhousie'],
    budgetMin: 11000,
    budgetMax: 24000,
    budgetNote: 'Covers hill-view stay, transfers, local sightseeing & meals (excl. flights).',
  },
  {
    name: 'Kerala',
    aliases: ['kerala', 'munnar', 'alleppey', 'wayanad', 'kochi', 'kovalam', 'thekkady', 'varkala'],
    spots: ['Munnar', 'Alleppey', 'Wayanad', 'Kochi', 'Kovalam', 'Thekkady'],
    budgetMin: 13500,
    budgetMax: 28000,
    budgetNote: 'Covers Munnar stay, Alleppey houseboat option, private cab & meals.',
  },
  {
    name: 'Goa',
    aliases: ['goa', 'baga', 'calangute', 'palolem', 'panjim', 'north goa', 'south goa'],
    spots: ['North Goa Beaches', 'South Goa Resorts', 'Old Goa Heritage', 'Dudhsagar Falls', 'Panjim & Mandovi Cruise', 'Anjuna & Vagator'],
    budgetMin: 8500,
    budgetMax: 20000,
    budgetNote: 'Covers beachside stay, North/South Goa sightseeing & meals.',
  },
  {
    name: 'Rajasthan',
    aliases: ['rajasthan', 'jaipur', 'udaipur', 'jaisalmer', 'jodhpur', 'pushkar', 'mount abu'],
    spots: ['Jaipur', 'Udaipur', 'Jaisalmer', 'Jodhpur', 'Pushkar', 'Mount Abu'],
    budgetMin: 12000,
    budgetMax: 26000,
    budgetNote: 'Covers heritage stays, fort tours, desert camp option & transfers.',
  },
  {
    name: 'Tamil Nadu',
    aliases: ['tamil nadu', 'tamilnadu', 'tn', 'ooty', 'kodaikanal', 'madurai', 'rameswaram', 'kanyakumari', 'mahabalipuram', 'chennai'],
    spots: ['Ooty', 'Kodaikanal', 'Madurai', 'Rameswaram', 'Kanyakumari', 'Mahabalipuram'],
    budgetMin: 10500,
    budgetMax: 22000,
    budgetNote: 'Covers temple darshan circuits or hill station stays with cab & meals.',
  },
  {
    name: 'Ladakh',
    aliases: ['ladakh', 'leh', 'pangong', 'nubra', 'khardung', 'zanskar'],
    spots: ['Leh', 'Pangong Tso Lake', 'Nubra Valley', 'Khardung La Pass', 'Magnetic Hill & Sangam', 'Tso Moriri'],
    budgetMin: 21000,
    budgetMax: 39000,
    budgetNote: 'Covers acclimatized stay, permits, Nubra–Pangong circuit & meals.',
  },
  {
    name: 'Andaman & Nicobar',
    aliases: ['andaman', 'nicobar', 'port blair', 'havelock', 'neil island', 'swaraj dweep', 'radhanagar'],
    spots: ['Port Blair', 'Havelock Island', 'Neil Island', 'Radhanagar Beach', 'Elephant Beach', 'Cellular Jail'],
    budgetMin: 22000,
    budgetMax: 42000,
    budgetNote: 'Covers island hotels, cruise ferries, sightseeing & water activity assistance.',
  },
  {
    name: 'Jammu & Kashmir',
    aliases: ['kashmir', 'jammu', 'srinagar', 'gulmarg', 'pahalgam', 'sonamarg', 'j&k', 'dal lake', 'vaishno devi'],
    spots: ['Srinagar & Dal Lake', 'Gulmarg', 'Pahalgam', 'Sonamarg', 'Doodhpathri', 'Vaishno Devi'],
    budgetMin: 16500,
    budgetMax: 32000,
    budgetNote: 'Covers hotel & houseboat stay, Shikara ride, valley cab & meals.',
  },
  {
    name: 'Uttarakhand',
    aliases: ['uttarakhand', 'rishikesh', 'nainital', 'mussoorie', 'haridwar', 'kedarnath', 'badrinath', 'jim corbett', 'auli'],
    spots: ['Nainital', 'Mussoorie', 'Rishikesh', 'Haridwar', 'Jim Corbett', 'Auli'],
    budgetMin: 10000,
    budgetMax: 23000,
    budgetNote: 'Covers scenic stays, river/temple visits, local cab & meals.',
  },
  {
    name: 'Uttar Pradesh',
    aliases: ['uttar pradesh', 'up', 'varanasi', 'kashi', 'ayodhya', 'prayagraj', 'agra', 'mathura', 'vrindavan'],
    spots: ['Varanasi (Kashi)', 'Ayodhya', 'Prayagraj', 'Agra', 'Mathura', 'Vrindavan'],
    budgetMin: 9500,
    budgetMax: 20000,
    budgetNote: 'Covers darshan assistance, comfortable hotels, AC transfers & satvik meals.',
  },
  {
    name: 'Sikkim & Darjeeling',
    aliases: ['sikkim', 'gangtok', 'darjeeling', 'pelling', 'lachung', 'northeast', 'kalimpong'],
    spots: ['Gangtok', 'Darjeeling', 'Pelling', 'Tsomgo Lake', 'Lachung', 'Nathula Pass'],
    budgetMin: 15500,
    budgetMax: 30000,
    budgetNote: 'Covers mountain hotels, permits, sightseeing vehicle & meals.',
  },
  {
    name: 'Karnataka',
    aliases: ['karnataka', 'coorg', 'hampi', 'mysore', 'gokarna', 'chikmagalur', 'bengaluru'],
    spots: ['Coorg', 'Hampi', 'Mysore', 'Gokarna', 'Chikmagalur', 'Badami'],
    budgetMin: 9500,
    budgetMax: 21000,
    budgetNote: 'Covers estate stays or heritage hotels, local tours & meals.',
  },
  {
    name: 'Maharashtra',
    aliases: ['maharashtra', 'lonavala', 'mahabaleshwar', 'shirdi', 'alibaug', 'nashik', 'ajanta', 'ellora'],
    spots: ['Mahabaleshwar', 'Lonavala', 'Shirdi', 'Alibaug', 'Nashik', 'Ajanta & Ellora'],
    budgetMin: 7500,
    budgetMax: 16500,
    budgetNote: 'Covers weekend getaway hotels, sightseeing transfers & meals.',
  },
  {
    name: 'Gujarat',
    aliases: ['gujarat', 'kutch', 'rann', 'somnath', 'dwarka', 'gir', 'statue of unity', 'ahmedabad'],
    spots: ['Rann of Kutch', 'Dwarka', 'Somnath', 'Gir National Park', 'Statue of Unity', 'Ahmedabad'],
    budgetMin: 11000,
    budgetMax: 24000,
    budgetNote: 'Covers spiritual or wildlife stays, transfers & meals.',
  },
  {
    name: 'Meghalaya',
    aliases: ['meghalaya', 'shillong', 'cherrapunji', 'dawki', 'mawlynnong'],
    spots: ['Shillong', 'Cherrapunji', 'Dawki River', 'Mawlynnong', 'Double Decker Bridge', 'Laitlum Canyons'],
    budgetMin: 17500,
    budgetMax: 32000,
    budgetNote: 'Covers boutique stays, waterfall & cave circuit, private cab & meals.',
  },
];

export const INTERNATIONAL_REGIONS: RegionGuide[] = [
  {
    name: 'Bali',
    aliases: ['bali', 'indonesia', 'ubud', 'kuta', 'seminyak', 'nusa penida'],
    spots: ['Ubud', 'Nusa Penida', 'Seminyak', 'Uluwatu Temple', 'Kintamani', 'Kuta Beach'],
    budgetMin: 42000,
    budgetMax: 78000,
    budgetNote: 'Estimated land package with resort/villa stay, tours & transfers (flights extra).',
  },
  {
    name: 'Dubai',
    aliases: ['dubai', 'uae', 'abu dhabi', 'emirates'],
    spots: ['Burj Khalifa & Downtown', 'Desert Safari', 'Dubai Marina', 'Palm Jumeirah', 'Abu Dhabi Grand Mosque', 'Miracle Garden'],
    budgetMin: 48000,
    budgetMax: 92000,
    budgetNote: 'Estimated package with hotel, visa assistance, desert safari & city tours.',
  },
  {
    name: 'Thailand',
    aliases: ['thailand', 'phuket', 'krabi', 'bangkok', 'pattaya', 'koh samui', 'phi phi'],
    spots: ['Phuket', 'Krabi', 'Bangkok', 'Pattaya', 'Phi Phi Islands', 'Chiang Mai'],
    budgetMin: 34000,
    budgetMax: 65000,
    budgetNote: 'Estimated package with island-hopping tours, hotels & transfers.',
  },
  {
    name: 'Maldives',
    aliases: ['maldives', 'male', 'overwater'],
    spots: ['Water Villa Resort', 'Maafushi Island', 'Hulhumale', 'Snorkeling Reefs', 'Sunset Dolphin Cruise', 'Male City Tour'],
    budgetMin: 58000,
    budgetMax: 125000,
    budgetNote: 'Estimated resort stay with speedboat/seaplane transfer & meal plan.',
  },
  {
    name: 'Singapore',
    aliases: ['singapore', 'sentosa', 'marina bay'],
    spots: ['Marina Bay Sands', 'Sentosa Island', 'Universal Studios', 'Gardens by the Bay', 'Night Safari', 'Clarke Quay'],
    budgetMin: 52000,
    budgetMax: 95000,
    budgetNote: 'Estimated package with hotel, major attraction passes & airport transfers.',
  },
  {
    name: 'Vietnam',
    aliases: ['vietnam', 'hanoi', 'halong', 'da nang', 'ho chi minh', 'phu quoc', 'hoi an'],
    spots: ['Hanoi', 'Ha Long Bay', 'Da Nang', 'Hoi An', 'Phu Quoc Island', 'Ho Chi Minh City'],
    budgetMin: 38000,
    budgetMax: 72000,
    budgetNote: 'Estimated land package with cruise option, stays & guided tours.',
  },
  {
    name: 'Sri Lanka',
    aliases: ['sri lanka', 'colombo', 'kandy', 'bentota', 'ella', 'nuwara eliya', 'galle'],
    spots: ['Kandy', 'Ella', 'Bentota', 'Nuwara Eliya', 'Galle Fort', 'Colombo'],
    budgetMin: 28000,
    budgetMax: 56000,
    budgetNote: 'Estimated scenic circuit with hotels, private driver & meals.',
  },
  {
    name: 'Malaysia',
    aliases: ['malaysia', 'kuala lumpur', 'langkawi', 'genting', 'penang'],
    spots: ['Kuala Lumpur', 'Langkawi', 'Genting Highlands', 'Batu Caves', 'Penang', 'Sunway Lagoon'],
    budgetMin: 32000,
    budgetMax: 60000,
    budgetNote: 'Estimated package with city stays, island excursions & transfers.',
  },
  {
    name: 'Europe',
    aliases: ['europe', 'switzerland', 'paris', 'italy', 'france', 'london', 'amsterdam', 'austria'],
    spots: ['Switzerland Alps', 'Paris', 'Italy Highlights', 'Amsterdam', 'Vienna & Salzburg', 'London'],
    budgetMin: 125000,
    budgetMax: 240000,
    budgetNote: 'Estimated curated multi-city Europe land package (flights & visa assisted).',
  },
];

export const POPULAR_AIRPORTS = [
  'Nagpur (NAG)',
  'Mumbai (BOM)',
  'New Delhi (DEL)',
  'Pune (PNQ)',
  'Bengaluru (BLR)',
  'Chennai (MAA)',
  'Hyderabad (HYD)',
  'Kolkata (CCU)',
  'Goa (GOI)',
  'Kochi (COK)',
  'Jaipur (JAI)',
  'Ahmedabad (AMD)',
  'Dubai (DXB)',
  'Bangkok (BKK)',
  'Singapore (SIN)',
  'Bali (DPS)',
];

export const POPULAR_STATIONS = [
  'Nagpur Jn (NGP)',
  'New Delhi (NDLS)',
  'Mumbai CSMT',
  'Pune Jn (PUNE)',
  'Chennai Central (MAS)',
  'Secunderabad Jn (SC)',
  'KSR Bengaluru (SBC)',
  'Howrah Jn (HWH)',
  'Varanasi Jn (BSB)',
  'Ayodhya Cantt (AYC)',
  'Jaipur Jn (JP)',
  'Ahmedabad Jn (ADI)',
  'Ernakulam Jn (ERS)',
  'Jammu Tawi (JAT)',
];

export function matchRegionGuide(
  rawInput: string,
  serviceType: 'domestic' | 'international'
): RegionGuide | null {
  const q = rawInput.trim().toLowerCase();
  if (!q) return null;
  const list =
    serviceType === 'domestic' ? DOMESTIC_REGIONS : INTERNATIONAL_REGIONS;

  const exact = list.find(
    (r) =>
      r.name.toLowerCase() === q ||
      r.aliases.some((alias) => alias.toLowerCase() === q) ||
      r.spots.some((spot) => spot.toLowerCase() === q)
  );
  if (exact) return exact;

  if (q.length < 3) return null;

  return (
    list.find((r) => r.name.toLowerCase().startsWith(q)) ?? null
  );
}

export function getBudgetEstimate(
  destination: string,
  regionName: string,
  serviceType: 'domestic' | 'international'
): {
  min: number;
  max: number;
  note: string;
  presets: number[];
} {
  const region =
    matchRegionGuide(regionName, serviceType) ||
    matchRegionGuide(destination, serviceType);

  if (region) {
    const mid = Math.round(((region.budgetMin + region.budgetMax) / 2) / 500) * 500;
    const comfort = Math.round((region.budgetMax * 1.15) / 500) * 500;
    return {
      min: region.budgetMin,
      max: region.budgetMax,
      note: region.budgetNote,
      presets: [region.budgetMin, mid, region.budgetMax, comfort],
    };
  }

  if (serviceType === 'international') {
    return {
      min: 38000,
      max: 85000,
      note: 'Typical per-person estimate for international stays, tours & transfers (flights extra unless requested).',
      presets: [40000, 55000, 75000, 100000],
    };
  }

  return {
    min: 10000,
    max: 25000,
    note: 'Typical per-person estimate for domestic stays, sightseeing, transfers & meal plan.',
    presets: [10000, 15000, 20000, 30000],
  };
}
