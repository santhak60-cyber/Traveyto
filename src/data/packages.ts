import { StayTier, TourPackage } from '../types';
import { STITCH_IMAGES } from './images';

export const MANALI_STAY_TIERS: StayTier[] = [
  {
    id: 'deluxe',
    label: 'Deluxe',
    pricePerCouple: 20999,
    hotels:
      'Hotel Morning Star, Royal Vista, Apple Croft, Rhythm Retreat, The Manali Lodge, or Snow Villa.',
  },
  {
    id: 'super-deluxe',
    label: 'Super Deluxe',
    pricePerCouple: 23999,
    hotels:
      'Mountain Green Villa, Tangle Wood Villa, Hiltonn View, The Raida Villa, Sajjanu Suites, or Sunrise Villa.',
  },
  {
    id: 'luxury',
    label: 'Luxury',
    pricePerCouple: 27999,
    popular: true,
    hotels:
      'Evoque Hotels, Hill Country Resort & Spa, Snow Bloom Resort & Spa, Pristine Inn, or Snow Heaven Resort.',
  },
  {
    id: 'premium',
    label: 'Premium',
    pricePerCouple: 34999,
    hotels:
      'The Whitestone Resorts, Westin Laurent & Banon Resort, Rock Manali, Ashapuri Residency, or Apple Bud Cottages.',
  },
];

export const TOUR_PACKAGES: TourPackage[] = [
  {
    id: 'manali-volvo',
    title: 'Kullu–Manali Volvo Tour',
    shortTitle: 'Kullu–Manali Volvo',
    route: 'Delhi · Hadimba · Solang Valley · Kasol · Manikaran',
    location: 'Himachal Pradesh',
    categoryLabel: 'Hills & Honeymoon',
    badge: 'Best Seller',
    durationLabel: '5N / 6D',
    durationDays: 6,
    durationGroup: 'medium',
    price: 11999,
    priceUnit: 'person',
    rating: '4.9',
    reviews: 428,
    image: STITCH_IMAGES.hillStation,
    imageAlt: 'Snow-dusted Himalayan valleys and deodar forests in Manali',
    gallery: [
      STITCH_IMAGES.hillStation,
      STITCH_IMAGES.itineraryManali,
      STITCH_IMAGES.collegeTrek,
    ],
    summary: 'AC Volvo from Delhi · Solang Valley · Breakfast & Dinner',
    bullets: [
      'Round-trip AC Semi-Sleeper Volvo from Delhi',
      '3N Deluxe stay, 3 breakfasts, 3 dinners & private car',
      'Candlelight dinner, cake & flower decor options',
    ],
    highlights: [
      { icon: 'bus', label: 'AC Volvo' },
      { icon: 'hotel', label: 'Mountain View' },
      { icon: 'utensils', label: 'Breakfast & Dinner' },
    ],
    catalogCategories: ['hills', 'college'],
    homeCategories: ['himalayas', 'group'],
    holidayCategories: ['all', 'group', 'college', 'honeymoon'],
    searchKeywords:
      'manali kullu solang valley kasol manikaran volvo himachal honeymoon snow',
    included: [
      'Round-trip AC Semi-Sleeper Volvo from Delhi',
      '3 Nights mountain hotel stay',
      'Daily Breakfast & Dinner (MAP)',
      'Private cab for Solang Valley, Local, Kullu & Manikaran',
    ],
    excluded: [
      'Train/Flight from Nagpur to Delhi',
      'Rohtang Pass permit & adventure sports',
      'Lunch, room heater & 5% GST as applicable',
    ],
    notes:
      'Includes 02 AC Semi-Sleeper Volvo tickets (Delhi–Manali–Delhi), 3N hotel stay, 3 breakfasts + 3 dinners, private Alto sightseeing, and honeymoon candlelight dinner. Excludes lunch, room heater, Rohtang Pass & 5% GST.',
    days: [
      {
        day: 'Day 1',
        title: 'Delhi – Manali Overnight Volvo (580 km)',
        time: '5:30 PM Departure',
        meals: ['Evening Snack'],
        detail:
          'Board your AC Semi-Sleeper Volvo bus at 5:30 PM from R K Ashram Metro Station / Majnu Ka Tilla for an overnight Himalayan journey.',
      },
      {
        day: 'Day 2',
        title: 'Manali Arrival & Local City Tour',
        time: '10:00 AM – 6:00 PM',
        meals: ['Dinner'],
        detail:
          'Morning pickup from Manali Volvo Stand to hotel. Afternoon sightseeing to Hadimba Devi Temple, Tibetan Monastery, Club House & Mall Road.',
      },
      {
        day: 'Day 3',
        title: 'Solang Valley Full-Day Excursion',
        time: '9:00 AM – 5:30 PM',
        meals: ['Breakfast', 'Dinner'],
        detail:
          'Visit Solang Valley for snow-capped peaks, glacier views, and optional skiing, paragliding, zorbing & snow biking.',
      },
      {
        day: 'Day 4',
        title: 'Kullu, Kasol & Manikaran Tour',
        time: '9:30 AM – 6:00 PM',
        meals: ['Breakfast', 'Dinner'],
        detail:
          'Full-day trip via Kasol Valley & Parvati River to Manikaran Hot Sulphur Springs, Vaishno Devi Temple, Angora Shawl Factory & Babeli.',
      },
      {
        day: 'Day 5',
        title: 'Leisure & Return Volvo to Delhi',
        time: '12:00 PM – 4:00 PM',
        meals: ['Breakfast'],
        detail:
          'Check out at 12 noon, enjoy Mall Road shopping for shawls and handicrafts, then board the 4:00 PM Volvo back to Delhi.',
      },
      {
        day: 'Day 6',
        title: 'Morning Arrival at ISBT Delhi',
        time: '6:00 AM Arrival',
        meals: [],
        detail:
          'Arrive at ISBT Delhi around 6:00 AM with sweet Himalayan memories.',
      },
    ],
    unitType: 'couple',
    unitLabel: 'Couples / Rooms',
    unitSub: '2 Adults per couple',
    isFeaturedHome: true,
    manaliTiers: MANALI_STAY_TIERS,
  },
  {
    id: 'kashmir-paradise',
    title: 'Kashmir Paradise Tour',
    shortTitle: 'Kashmir Paradise',
    route: 'Srinagar · Gulmarg · Pahalgam · Sonamarg',
    location: 'Srinagar · Gulmarg',
    categoryLabel: 'Scenic & Cultural',
    badge: 'Honeymoon Pick',
    durationLabel: '4N / 5D',
    durationDays: 5,
    durationGroup: 'medium',
    price: 18999,
    priceUnit: 'person',
    rating: '4.9',
    reviews: 215,
    image: STITCH_IMAGES.kashmirDal,
    imageAlt:
      'Wooden shikara boats gliding across Dal Lake in Srinagar Kashmir at golden hour',
    gallery: [
      STITCH_IMAGES.kashmirDal,
      STITCH_IMAGES.itineraryKashmir,
      STITCH_IMAGES.hillStation,
    ],
    summary: 'Dal Lake Houseboat · Shikara Ride · Gondola Transfers',
    bullets: [
      'Dal Lake houseboat stay & sunset shikara ride included',
      'Gulmarg Gondola & Betaab Valley guided excursions',
      'Heated boutique hotels with daily breakfast & dinner',
    ],
    highlights: [
      { icon: 'ship', label: 'Shikara Ride' },
      { icon: 'hotel', label: 'Houseboat' },
      { icon: 'utensils', label: 'Breakfast & Dinner' },
    ],
    catalogCategories: ['hills', 'heritage'],
    homeCategories: ['himalayas', 'coast'],
    holidayCategories: ['all', 'honeymoon', 'family'],
    searchKeywords: 'kashmir srinagar dal lake gulmarg pahalgam sonamarg shikara',
    included: [
      '3N Boutique Hotel + 1N Dal Lake Houseboat',
      '1-Hour Private Shikara Ride',
      'Daily Breakfast & Dinner',
      'Private AC Cab for Gulmarg & Pahalgam',
    ],
    excluded: [
      'Airfare to Srinagar',
      'Gulmarg Gondola Phase 1 & 2 tickets',
      'Pony rides & Betaab Valley union cab',
    ],
    days: [
      {
        day: 'Day 1',
        title: 'Srinagar Arrival & Dal Lake Shikara',
        time: '12:00 PM – 7:00 PM',
        meals: ['Dinner'],
        detail:
          'Airport pickup, check in to a traditional Dal Lake houseboat, and enjoy a 1-hour sunset shikara glide across floating gardens.',
      },
      {
        day: 'Day 2',
        title: 'Gulmarg Snow Meadows',
        time: '8:30 AM – 5:30 PM',
        meals: ['Breakfast', 'Dinner'],
        detail:
          'Full-day trip to Gulmarg with optional Gondola cable car up to Apharwat Peak and alpine photography.',
      },
      {
        day: 'Day 3',
        title: 'Pahalgam Valley & Lidder River',
        time: '8:30 AM – 6:30 PM',
        meals: ['Breakfast', 'Dinner'],
        detail:
          'Drive via Pampore saffron fields to Pahalgam; explore Aru Valley and Betaab Valley along the Lidder River.',
      },
      {
        day: 'Day 4',
        title: 'Mughal Gardens & Local Bazaar',
        time: '9:30 AM – 5:30 PM',
        meals: ['Breakfast', 'Dinner'],
        detail:
          'Visit Nishat Bagh, Shalimar Bagh, and Shankaracharya Temple; shop for Pashmina and dry fruits.',
      },
      {
        day: 'Day 5',
        title: 'Srinagar Airport Departure',
        time: '9:00 AM – 12:00 PM',
        meals: ['Breakfast'],
        detail:
          'Leisurely breakfast followed by timely private drop at Srinagar Airport.',
      },
    ],
    unitType: 'person',
    unitLabel: 'Adult Travelers',
    unitSub: 'Includes Dal Lake houseboat stay',
    isFeaturedHome: true,
  },
  {
    id: 'south-temple',
    title: 'South India Divine Circuit',
    shortTitle: 'South India Temple Circuit',
    route: 'Madurai · Rameshwaram · Kanyakumari',
    location: 'Madurai · Rameshwaram',
    categoryLabel: 'Spiritual / Divine',
    badge: 'Divine Yatra',
    durationLabel: '4N / 5D',
    durationDays: 5,
    durationGroup: 'medium',
    price: 14499,
    priceUnit: 'person',
    rating: '4.9',
    reviews: 284,
    image: STITCH_IMAGES.southTemple,
    imageAlt: 'Intricately carved Dravidian temple gopuram at sunrise',
    gallery: [
      STITCH_IMAGES.southTemple,
      STITCH_IMAGES.keralaBackwaters,
      STITCH_IMAGES.hampiRuins,
    ],
    summary: 'Senior-Friendly Darshan · Pure Satvik Meals · AC Coach',
    bullets: [
      'Priority darshan assistance at Meenakshi & Ramanathaswamy',
      '3-star stays near temple precincts with pure veg satvik meals',
      'Triveni Sangam sunrise boat excursion & senior-friendly pace',
    ],
    highlights: [
      { icon: 'landmark', label: 'Priority Darshan' },
      { icon: 'hotel', label: 'Satvik Stay' },
      { icon: 'utensils', label: 'Pure Veg Meals' },
    ],
    catalogCategories: ['spiritual'],
    homeCategories: ['spiritual'],
    holidayCategories: ['all', 'spiritual', 'family'],
    searchKeywords:
      'south india temple madurai rameshwaram kanyakumari meenakshi spiritual divine',
    included: [
      'Senior-friendly AC Coach & Tempo Traveller',
      'Pure Satvik Vegetarian Meals',
      '4N Clean Heritage Stays',
      'Assisted Temple Darshan Coordination',
    ],
    excluded: [
      'Train/Flight tickets to Madurai',
      'Special VIP darshan fees',
      'Personal tips & laundry',
    ],
    days: [
      {
        day: 'Day 1',
        title: 'Madurai Arrival & Meenakshi Amman Darshan',
        time: '12:00 PM – 8:00 PM',
        meals: ['Dinner'],
        detail:
          'Warm welcome at Madurai, hotel check-in, and guided evening darshan at Meenakshi Amman Temple.',
      },
      {
        day: 'Day 2',
        title: 'Pamban Bridge & Rameshwaram',
        time: '8:00 AM – 6:30 PM',
        meals: ['Breakfast', 'Dinner'],
        detail:
          'Morning drive across the iconic Pamban Bridge to Rameshwaram with evening Agni Theertham visit.',
      },
      {
        day: 'Day 3',
        title: 'Ramanathaswamy Temple & Dhanushkodi',
        time: '6:30 AM – 6:00 PM',
        meals: ['Breakfast', 'Dinner'],
        detail:
          'Early morning sacred bath ritual and priority temple darshan, followed by Dhanushkodi coastal drive and transfer to Kanyakumari.',
      },
      {
        day: 'Day 4',
        title: 'Kanyakumari Triveni Sangam',
        time: '7:30 AM – 7:00 PM',
        meals: ['Breakfast', 'Dinner'],
        detail:
          'Ferry to Vivekananda Rock Memorial and sunset at the southern tip overlooking the confluence.',
      },
      {
        day: 'Day 5',
        title: 'Sunrise & Return Transfer',
        time: '6:00 AM – 12:00 PM',
        meals: ['Breakfast'],
        detail:
          'Morning sunrise over the confluence, satvik breakfast, and drop-off at Madurai or Trivandrum.',
      },
    ],
    unitType: 'person',
    unitLabel: 'Adult Travelers',
    unitSub: 'Twin-sharing accommodation',
    isFeaturedHome: true,
  },
  {
    id: 'goa-group',
    title: 'Goa Coast & Group Escape',
    shortTitle: 'Goa Coast Escape',
    route: 'North Goa · Old Goa Churches · Mandovi Cruise',
    location: 'North & South Goa',
    categoryLabel: 'College & Friends Special',
    badge: 'Group Favorite',
    durationLabel: '3N / 4D',
    durationDays: 4,
    durationGroup: 'short',
    price: 6999,
    priceUnit: 'person',
    rating: '4.8',
    reviews: 312,
    image: STITCH_IMAGES.goaCoast,
    imageAlt:
      'Palm-lined golden beach and historic Portuguese fort overlooking the sea in Goa',
    gallery: [
      STITCH_IMAGES.goaCoast,
      STITCH_IMAGES.itineraryGoa,
      STITCH_IMAGES.heroCoastalAerial,
    ],
    summary: 'Beachside Resort · Mandovi Cruise · AC Transfers',
    bullets: [
      'Beachside resort stay near Calangute & Baga',
      'Fort Aguada, Chapora & Old Goa UNESCO heritage tour',
      'AC group transfers & sunset Mandovi river cruise',
    ],
    highlights: [
      { icon: 'bus', label: 'AC Transfers' },
      { icon: 'hotel', label: '3★ Beach Resort' },
      { icon: 'utensils', label: 'Breakfast & Cruise' },
    ],
    catalogCategories: ['college'],
    homeCategories: ['coast', 'group'],
    holidayCategories: ['all', 'weekend', 'group', 'college', 'family'],
    searchKeywords: 'goa beach calangute baga old goa dudhsagar college group cruise',
    included: [
      '3 nights AC resort accommodation near Calangute/Baga',
      'Daily buffet breakfast & 1 dinner',
      'North & South Goa AC sightseeing',
      'Mandovi River evening sunset cruise ticket',
    ],
    excluded: [
      'Airfare / Train tickets to Madgaon or Thivim',
      'Water sports, scooter rentals & personal expenses',
      '5% GST as applicable',
    ],
    days: [
      {
        day: 'Day 1',
        title: 'Goa Arrival & Calangute Sunset',
        time: '11:00 AM – 8:00 PM',
        meals: ['Dinner'],
        detail:
          'Station/airport pickup, beachside resort check-in, and evening stroll along Calangute and Baga Beach.',
      },
      {
        day: 'Day 2',
        title: 'North Goa Forts & Mandovi Cruise',
        time: '9:30 AM – 9:00 PM',
        meals: ['Breakfast', 'Dinner'],
        detail:
          'Visit Fort Aguada, Sinquerim, and Chapora Fort, followed by an evening Mandovi River sunset cruise with live folk music.',
      },
      {
        day: 'Day 3',
        title: 'Old Goa Heritage & South Goa Beaches',
        time: '10:00 AM – 7:00 PM',
        meals: ['Breakfast'],
        detail:
          'Explore Basilica of Bom Jesus, Se Cathedral, Dona Paula, and Miramar Beach.',
      },
      {
        day: 'Day 4',
        title: 'Morning Market & Departure',
        time: '8:30 AM – 12:00 PM',
        meals: ['Breakfast'],
        detail:
          'Breakfast at resort, Panjim Latin Quarter walk, and comfortable group drop-off.',
      },
    ],
    unitType: 'person',
    unitLabel: 'Adult Travelers',
    unitSub: 'Quad/triple sharing for groups',
    isFeaturedHome: true,
  },
  {
    id: 'family-yatra',
    title: 'Kashi, Prayagraj & Ayodhya Yatra',
    shortTitle: 'Kashi & Ayodhya Yatra',
    route: 'Varanasi · Triveni Sangam · Ram Janmabhoomi',
    location: 'Kashi · Ayodhya',
    categoryLabel: 'Family & Group Special',
    badge: 'Sacred Yatra',
    durationLabel: '5N / 6D',
    durationDays: 6,
    durationGroup: 'medium',
    price: 14999,
    priceUnit: 'person',
    rating: '4.9',
    reviews: 263,
    image: STITCH_IMAGES.varanasiAarti,
    imageAlt: 'Evening Ganga Aarti in Varanasi glowing over the river ghats',
    gallery: [
      STITCH_IMAGES.varanasiAarti,
      STITCH_IMAGES.familyGroup,
      STITCH_IMAGES.heroHeritageTemple,
    ],
    summary: 'Ganga Aarti Boat · Ram Mandir Darshan · Satvik Meals',
    bullets: [
      'Reserved Ganga Aarti boat seating & Kashi Vishwanath tour',
      'Wheelchair & senior-friendly hotels with elevator access',
      'Full-time Traveyto tour manager for group coordination',
    ],
    highlights: [
      { icon: 'landmark', label: 'Assisted Darshan' },
      { icon: 'hotel', label: 'Senior-Friendly Stay' },
      { icon: 'utensils', label: 'Pure Satvik Meals' },
    ],
    catalogCategories: ['spiritual', 'heritage'],
    homeCategories: ['spiritual'],
    holidayCategories: ['all', 'spiritual', 'family', 'group'],
    searchKeywords:
      'kashi varanasi prayagraj ayodhya ram mandir ganga aarti yatra pilgrimage',
    included: [
      '5N Clean Family Hotel Stays with elevator access',
      'Pure Vegetarian Satvik Breakfast & Dinner',
      'Private AC Innova / Tempo Traveller',
      'Morning Boat Ride & Reserved Ganga Aarti Access',
    ],
    excluded: [
      'Train/Flight to Varanasi',
      'Sugam Darshan pass charges',
      'Personal puja samagri & lunches',
    ],
    days: [
      {
        day: 'Day 1',
        title: 'Varanasi Arrival & Evening Ganga Aarti',
        time: '11:00 AM – 8:30 PM',
        meals: ['Dinner'],
        detail:
          'Airport/station pickup, hotel check-in, and reserved boat seating for the Dashashwamedh Ghat Ganga Aarti.',
      },
      {
        day: 'Day 2',
        title: 'Kashi Vishwanath & Sarnath',
        time: '6:00 AM – 6:00 PM',
        meals: ['Breakfast', 'Dinner'],
        detail:
          'Morning Kashi Vishwanath Corridor darshan, Annapurna Temple, and peaceful afternoon visit to Sarnath.',
      },
      {
        day: 'Day 3',
        title: 'Prayagraj Triveni Sangam',
        time: '7:00 AM – 6:30 PM',
        meals: ['Breakfast', 'Dinner'],
        detail:
          'Comfortable drive to Prayagraj for sacred Sangam boat ride and Hanuman Mandir visit.',
      },
      {
        day: 'Day 4',
        title: 'Ayodhya Ram Janmabhoomi',
        time: '8:00 AM – 8:00 PM',
        meals: ['Breakfast', 'Dinner'],
        detail:
          'Proceed to Ayodhya, check in to a senior-friendly hotel, and attend evening Saryu Ghat Aarti.',
      },
      {
        day: 'Day 5',
        title: 'Hanuman Garhi & Kanak Bhawan',
        time: '7:30 AM – 5:00 PM',
        meals: ['Breakfast', 'Dinner'],
        detail:
          'Unpaced morning darshan at Shri Ram Mandir, Hanuman Garhi, and Kanak Bhawan.',
      },
      {
        day: 'Day 6',
        title: 'Blessings & Departure',
        time: '8:00 AM – 12:00 PM',
        meals: ['Breakfast'],
        detail:
          'Breakfast at hotel and assisted drop-off at Ayodhya or Lucknow airport/railway station.',
      },
    ],
    unitType: 'person',
    unitLabel: 'Adult Travelers',
    unitSub: 'Senior-friendly transport & stay',
    isFeaturedHome: true,
  },
  {
    id: 'jaipur-heritage',
    title: 'Jaipur Heritage & Culture',
    shortTitle: 'Jaipur Heritage Study Tour',
    route: 'Amber Fort · City Palace · Jantar Mantar',
    location: 'Jaipur, Rajasthan',
    categoryLabel: 'Heritage & Educational',
    badge: 'College / IV',
    durationLabel: '3N / 4D',
    durationDays: 4,
    durationGroup: 'short',
    price: 10499,
    priceUnit: 'person',
    rating: '4.8',
    reviews: 196,
    image: STITCH_IMAGES.jaipurHeritage,
    imageAlt: 'Warm sandstone arches of Amber Fort in Jaipur',
    gallery: [
      STITCH_IMAGES.jaipurHeritage,
      STITCH_IMAGES.heroHeritageTemple,
      STITCH_IMAGES.familyGroup,
    ],
    summary: 'AC Group Coach · Heritage Stay · All Meals Included',
    bullets: [
      'Guided architectural walk with historian & museum passes',
      'Heritage courtyard stay with traditional Rajasthani dinner',
      'Dedicated AC coach & student/faculty coordinator support',
    ],
    highlights: [
      { icon: 'train', label: 'Group Coach' },
      { icon: 'hotel', label: 'Heritage Stay' },
      { icon: 'utensils', label: 'All Meals' },
    ],
    catalogCategories: ['heritage', 'college'],
    homeCategories: ['group'],
    holidayCategories: ['all', 'college', 'corporate', 'group'],
    searchKeywords:
      'jaipur rajasthan amber fort hawa mahal city palace heritage agra college study',
    included: [
      '3 nights heritage courtyard hotel stay',
      'All meals (Breakfast, Lunch & Dinner)',
      'AC luxury coach for sightseeing',
      'Monument entry & historian guide support',
    ],
    excluded: [
      'Train/Flight fares to Jaipur',
      'Camera fees & personal shopping',
      '5% GST as applicable',
    ],
    days: [
      {
        day: 'Day 1',
        title: 'Arrival & Hawa Mahal Heritage Walk',
        time: '10:00 AM – 8:30 PM',
        meals: ['Lunch', 'Dinner'],
        detail:
          'Check in to your heritage haveli stay, followed by an orientation walk through Bapu Bazaar and sunset views of Hawa Mahal.',
      },
      {
        day: 'Day 2',
        title: 'Amber Fort & Jal Mahal',
        time: '9:00 AM – 6:00 PM',
        meals: ['Breakfast', 'Lunch', 'Dinner'],
        detail:
          'Morning guided exploration of Amber Fort’s Sheesh Mahal, Maota Lake, and Panna Meena ka Kund stepwell.',
      },
      {
        day: 'Day 3',
        title: 'City Palace, Jantar Mantar & Cultural Evening',
        time: '9:30 AM – 8:00 PM',
        meals: ['Breakfast', 'Lunch', 'Dinner'],
        detail:
          'Astronomical study at Jantar Mantar, City Palace museum visit, and an authentic Rajasthani folk dinner.',
      },
      {
        day: 'Day 4',
        title: 'Albert Hall Museum & Departure',
        time: '9:00 AM – 2:00 PM',
        meals: ['Breakfast'],
        detail:
          'Morning visit to Albert Hall Museum and local block-printing workshop before evening departure.',
      },
    ],
    unitType: 'person',
    unitLabel: 'Adult Travelers',
    unitSub: 'Heritage haveli stay included',
    isFeaturedHome: true,
  },
  {
    id: 'kerala-escape',
    title: "Kerala — God's Own Country",
    shortTitle: 'Kerala Backwaters & Munnar',
    route: 'Munnar · Thekkady · Alleppey Backwaters',
    location: 'Munnar · Alleppey',
    categoryLabel: 'Backwaters & Hills',
    badge: 'Best Seller',
    durationLabel: '4N / 5D',
    durationDays: 5,
    durationGroup: 'medium',
    price: 14999,
    priceUnit: 'person',
    rating: '4.9',
    reviews: 342,
    image: STITCH_IMAGES.keralaBackwaters,
    imageAlt:
      'Traditional wooden houseboat cruising the tranquil Kerala backwaters',
    gallery: [
      STITCH_IMAGES.keralaBackwaters,
      STITCH_IMAGES.itineraryKerala,
      STITCH_IMAGES.hillStation,
    ],
    summary: 'Private Sedan · Alleppey Houseboat · All Boat Meals',
    bullets: [
      'Munnar tea museum, Eravikulam & spice plantation walk',
      'Alleppey private houseboat cruise with Kerala meals',
      'Kathakali cultural evening & Periyar lake boat safari',
    ],
    highlights: [
      { icon: 'car', label: 'Private Sedan' },
      { icon: 'ship', label: 'Houseboat' },
      { icon: 'utensils', label: 'All Meals Boat' },
    ],
    catalogCategories: ['spiritual', 'hills'],
    homeCategories: [],
    holidayCategories: ['all', 'family', 'honeymoon', 'weekend'],
    searchKeywords:
      'kerala munnar thekkady alleppey backwaters houseboat kochi tea hills',
    included: [
      '3N hill resorts + 1N private Alleppey houseboat',
      'Private AC cab throughout',
      'Daily breakfast & all houseboat meals',
      'Driver allowance, tolls & parking',
    ],
    excluded: [
      'Flights / Train to Kochi',
      'Entry tickets & boat safari fees',
      '5% GST as applicable',
    ],
    days: [
      {
        day: 'Day 1',
        title: 'Kochi Arrival to Munnar Hills',
        time: '9:00 AM – 5:00 PM',
        meals: ['Dinner'],
        detail:
          'Scenic ascent past Cheeyappara waterfalls to Munnar tea-estate resort check-in.',
      },
      {
        day: 'Day 2',
        title: 'Munnar Tea Museum & Echo Point',
        time: '9:00 AM – 5:30 PM',
        meals: ['Breakfast', 'Dinner'],
        detail:
          'Explore Eravikulam National Park, Mattupetty Dam, and fragrant tea plantations.',
      },
      {
        day: 'Day 3',
        title: 'Thekkady Spice Walk & Periyar',
        time: '9:00 AM – 6:00 PM',
        meals: ['Breakfast', 'Dinner'],
        detail:
          'Drive to Thekkady for an aromatic spice garden tour, Periyar lake boat ride, and Kathakali show.',
      },
      {
        day: 'Day 4',
        title: 'Alleppey Private Houseboat Cruise',
        time: '12:00 PM – Overnight',
        meals: ['Breakfast', 'Lunch', 'Dinner'],
        detail:
          'Board your traditional kettuvallam houseboat at noon for a tranquil backwater cruise and Kerala sadya.',
      },
      {
        day: 'Day 5',
        title: 'Backwater Sunrise & Departure',
        time: '9:00 AM – 2:00 PM',
        meals: ['Breakfast'],
        detail:
          'Morning breakfast onboard, disembark at Alleppey, and transfer to Kochi.',
      },
    ],
    unitType: 'person',
    unitLabel: 'Adult Travelers',
    unitSub: 'Includes Alleppey houseboat cruise',
  },
  {
    id: 'hampi-heritage',
    title: 'Hampi & Badami Heritage',
    shortTitle: 'Hampi & Badami',
    route: 'Virupaksha Temple · Vittala · Badami Caves',
    location: 'Karnataka',
    categoryLabel: 'UNESCO Heritage & Temple',
    durationLabel: '3N / 4D',
    durationDays: 4,
    durationGroup: 'short',
    price: 10499,
    priceUnit: 'person',
    rating: '4.8',
    reviews: 158,
    image: STITCH_IMAGES.hampiRuins,
    imageAlt: 'Stone chariot and carved Vijayanagara pillars at Hampi',
    gallery: [
      STITCH_IMAGES.hampiRuins,
      STITCH_IMAGES.heroHeritageTemple,
      STITCH_IMAGES.southTemple,
    ],
    summary: 'Stone Chariot · Badami Rock-Cut Caves · Coracle Ride',
    bullets: [
      'Sunrise at Matanga Hill & Virupaksha Temple darshan',
      'Guided study of Stone Chariot & Badami Caves',
      'Tungabhadra coracle ride & heritage resort stay',
    ],
    highlights: [
      { icon: 'landmark', label: 'UNESCO Guide' },
      { icon: 'hotel', label: 'Heritage Resort' },
      { icon: 'ship', label: 'Coracle Ride' },
    ],
    catalogCategories: ['heritage', 'spiritual', 'college'],
    homeCategories: [],
    holidayCategories: ['all', 'group', 'weekend', 'spiritual'],
    searchKeywords:
      'hampi badami karnataka virupaksha vittala unesco heritage pattadakal',
    included: [
      '3N heritage resort stay',
      'Daily breakfast & dinner',
      'AC local sightseeing & historian guide',
      'Tungabhadra coracle boat ride',
    ],
    excluded: [
      'Train/Bus to Hospet',
      'Monument camera fees & lunches',
      '5% GST as applicable',
    ],
    days: [
      {
        day: 'Day 1',
        title: 'Hospet Arrival & Virupaksha Sunset',
        time: '12:00 PM – 7:00 PM',
        meals: ['Dinner'],
        detail:
          'Check in to your heritage resort, visit Virupaksha Temple, and catch sunset from Hemakuta Hill.',
      },
      {
        day: 'Day 2',
        title: 'Vittala Temple & Stone Chariot',
        time: '8:30 AM – 5:30 PM',
        meals: ['Breakfast', 'Dinner'],
        detail:
          'Guided architectural walk through Vittala Complex, Musical Pillars, Lotus Mahal, and Queen’s Bath.',
      },
      {
        day: 'Day 3',
        title: 'Badami Rock-Cut Caves & Pattadakal',
        time: '8:00 AM – 6:30 PM',
        meals: ['Breakfast', 'Dinner'],
        detail:
          'Full-day excursion to the 6th-century Badami Cave Temples and UNESCO-listed Pattadakal.',
      },
      {
        day: 'Day 4',
        title: 'Tungabhadra Coracle & Departure',
        time: '8:00 AM – 1:00 PM',
        meals: ['Breakfast'],
        detail:
          'Morning coracle boat ride across the Tungabhadra river before evening return transfer.',
      },
    ],
    unitType: 'person',
    unitLabel: 'Adult Travelers',
    unitSub: 'Includes guided UNESCO trail',
  },
  {
    id: 'hill-station',
    title: 'Hill Station Weekend Escape',
    shortTitle: 'Hill Station Escape',
    route: 'Manali · Shimla–Kufri · Coorg Options',
    location: 'North & South Hills',
    categoryLabel: 'Campus & Weekend Escape',
    durationLabel: '2N / 3D',
    durationDays: 3,
    durationGroup: 'short',
    price: 8499,
    priceUnit: 'person',
    rating: '4.7',
    reviews: 189,
    image: STITCH_IMAGES.collegeTrek,
    imageAlt: 'Students enjoying a sunrise viewpoint in the Himalayas',
    gallery: [
      STITCH_IMAGES.collegeTrek,
      STITCH_IMAGES.heroSoloFemaleTrek,
      STITCH_IMAGES.hillStation,
    ],
    summary: 'Sunrise Trek · Bonfire Dinner · Overnight Volvo',
    bullets: [
      'Guided sunrise nature trail & pine valley trek',
      'Hillside resort with evening bonfire & group dinner',
      'Overnight Volvo / Tempo Traveller transfers included',
    ],
    highlights: [
      { icon: 'mountain', label: 'Sunrise Trek' },
      { icon: 'hotel', label: 'Hill Resort' },
      { icon: 'bus', label: 'Volvo Transfers' },
    ],
    catalogCategories: ['hills', 'college'],
    homeCategories: [],
    holidayCategories: ['all', 'college', 'weekend', 'group'],
    searchKeywords:
      'hill station weekend munnar coorg shimla kufri manali campus trek bonfire',
    included: [
      '2N hillside resort stay',
      'Breakfast, bonfire evening & group dinner',
      'Overnight AC Volvo / Tempo Traveller transfers',
      'Guided sunrise peak trek',
    ],
    excluded: [
      'Lunches & personal adventure add-ons',
      '5% GST as applicable',
    ],
    days: [
      {
        day: 'Day 1',
        title: 'Scenic Ascent & Resort Check-In',
        time: '10:00 AM – 8:30 PM',
        meals: ['Dinner'],
        detail:
          'Overnight AC coach arrival, mountain resort check-in, pine valley walk, and evening bonfire.',
      },
      {
        day: 'Day 2',
        title: 'Sunrise Peak & Waterfall Trail',
        time: '6:30 AM – 6:00 PM',
        meals: ['Breakfast', 'Dinner'],
        detail:
          'Guided morning trek to the mist viewpoint, local spice market visit, and group photography session.',
      },
      {
        day: 'Day 3',
        title: 'Lakeside Morning & Departure',
        time: '8:30 AM – 1:00 PM',
        meals: ['Breakfast'],
        detail:
          'Relaxed breakfast, lakeside boating, and comfortable return journey.',
      },
    ],
    unitType: 'person',
    unitLabel: 'Student / Group Travelers',
    unitSub: 'Includes bonfire & group dinner',
  },
  {
    id: 'bali-honeymoon',
    title: 'Bali Tropical Honeymoon',
    shortTitle: 'Bali Honeymoon',
    route: 'Seminyak · Nusa Penida · Ubud · Uluwatu',
    location: 'Bali, Indonesia',
    categoryLabel: 'International Escape',
    badge: 'EMI Available',
    durationLabel: '5N / 6D',
    durationDays: 6,
    durationGroup: 'medium',
    price: 42999,
    priceUnit: 'person',
    rating: '4.9',
    reviews: 274,
    image: STITCH_IMAGES.baliHoneymoon,
    imageAlt: 'Tropical Bali cliffside infinity pool and lush jungle terrace',
    gallery: [
      STITCH_IMAGES.baliHoneymoon,
      STITCH_IMAGES.heroCoastalAerial,
      STITCH_IMAGES.goaCoast,
    ],
    summary: 'Private Pool Villa · Nusa Penida · Floating Breakfast',
    bullets: [
      '3N Seminyak + 2N Ubud Private Pool Villa',
      'Nusa Penida speedboat island tour with lunch',
      'Floating breakfast, couple spa & Uluwatu Kecak sunset',
    ],
    highlights: [
      { icon: 'plane', label: 'Airport Pickup' },
      { icon: 'hotel', label: 'Pool Villa' },
      { icon: 'utensils', label: 'Floating Breakfast' },
    ],
    catalogCategories: ['international', 'hills'],
    homeCategories: [],
    holidayCategories: ['all', 'international', 'honeymoon'],
    searchKeywords: 'bali indonesia international honeymoon seminyak ubud nusa penida villa',
    included: [
      '3N Seminyak + 2N Ubud Private Pool Villa',
      'Nusa Penida speedboat + lunch',
      'Floating breakfast & 60-min couple spa',
      'Private AC car with English-speaking driver',
    ],
    excluded: [
      'International flights & Bali Visa on Arrival',
      'Personal tips & travel insurance',
      '5% GST / TCS as applicable',
    ],
    days: [
      {
        day: 'Day 1',
        title: 'Denpasar Arrival & Seminyak Villa',
        time: '2:00 PM – 8:00 PM',
        meals: ['Dinner'],
        detail:
          'VIP airport flower garland welcome and transfer to your private Seminyak resort.',
      },
      {
        day: 'Day 2',
        title: 'Nusa Penida West Island Tour',
        time: '7:30 AM – 5:30 PM',
        meals: ['Breakfast', 'Lunch'],
        detail:
          'Speedboat to Kelingking Beach, Broken Beach, and Angel’s Billabong.',
      },
      {
        day: 'Day 3',
        title: 'Ubud Swing, Tegalalang & Pool Villa',
        time: '9:30 AM – 6:00 PM',
        meals: ['Breakfast'],
        detail:
          'Check into your Ubud private pool villa with romantic jungle swing & rice terrace visit.',
      },
      {
        day: 'Day 4',
        title: 'Floating Breakfast & Uluwatu Kecak',
        time: '8:30 AM – 8:30 PM',
        meals: ['Breakfast', 'Dinner'],
        detail:
          'Floating breakfast in your villa followed by Uluwatu cliff temple sunset & Kecak dance.',
      },
      {
        day: 'Day 5',
        title: 'Leisure Spa & Beach Club',
        time: '10:00 AM – 7:00 PM',
        meals: ['Breakfast'],
        detail:
          'Complimentary 60-minute Balinese couple spa and sunset leisure.',
      },
      {
        day: 'Day 6',
        title: 'Departure Transfer',
        time: '9:00 AM – 12:00 PM',
        meals: ['Breakfast'],
        detail: 'Private transfer to Ngurah Rai International Airport.',
      },
    ],
    unitType: 'person',
    unitLabel: 'Adult Travelers',
    unitSub: 'Private pool villa experience',
    isInternational: true,
  },
  {
    id: 'dubai-luxe',
    title: 'Dubai Luxe 5D/4N',
    shortTitle: 'Dubai Luxe',
    route: 'Dubai Marina · Burj Khalifa · Desert Safari · Abu Dhabi',
    location: 'Dubai, UAE',
    categoryLabel: 'International Escape',
    badge: 'Best Seller',
    durationLabel: '4N / 5D',
    durationDays: 5,
    durationGroup: 'medium',
    price: 48999,
    priceUnit: 'person',
    rating: '4.9',
    reviews: 389,
    image: STITCH_IMAGES.dubaiLuxe,
    imageAlt: 'Dubai illuminated skyline and luxury marina waterfront at dusk',
    gallery: [
      STITCH_IMAGES.dubaiLuxe,
      STITCH_IMAGES.heroCoastalAerial,
      STITCH_IMAGES.baliHoneymoon,
    ],
    summary: 'UAE Visa Included · 4★ Downtown · Dhow Cruise BBQ',
    bullets: [
      '4 nights 4★ downtown hotel with daily breakfast',
      '30-day UAE tourist visa & Marina Dhow Cruise BBQ',
      'Burj Khalifa 124th floor, Desert Safari & Abu Dhabi tour',
    ],
    highlights: [
      { icon: 'plane', label: 'Visa Included' },
      { icon: 'hotel', label: '4★ Downtown' },
      { icon: 'utensils', label: 'Dhow Cruise BBQ' },
    ],
    catalogCategories: ['international'],
    homeCategories: [],
    holidayCategories: ['all', 'international', 'family', 'corporate', 'honeymoon'],
    searchKeywords:
      'dubai uae international burj khalifa desert safari abu dhabi visa dhow cruise',
    included: [
      '4 nights 4★ hotel with breakfast',
      '30-day UAE tourist visa included',
      'Burj Khalifa 124th floor & Desert Safari with BBQ',
      'Marina Dhow Cruise & Abu Dhabi city tour',
    ],
    excluded: [
      'Return international airfare',
      'Tourism Dirham fee payable at hotel',
      'Personal expenses & 5% GST / TCS',
    ],
    days: [
      {
        day: 'Day 1',
        title: 'Arrival & Marina Dhow Cruise',
        time: '1:00 PM – 10:00 PM',
        meals: ['Dinner'],
        detail:
          'Airport pickup, 4★ hotel check-in, and evening Dubai Marina Dhow Cruise with buffet dinner.',
      },
      {
        day: 'Day 2',
        title: 'Dubai City Tour & Burj Khalifa 124th',
        time: '9:30 AM – 8:00 PM',
        meals: ['Breakfast'],
        detail:
          'Palm Jumeirah, Atlantis photo stop, Dubai Mall fountains, and Burj Khalifa At The Top.',
      },
      {
        day: 'Day 3',
        title: 'Red Dune Desert Safari & BBQ',
        time: '3:00 PM – 9:30 PM',
        meals: ['Breakfast', 'Dinner'],
        detail:
          '4x4 dune bashing, camel ride, sunset photos, and live Tanoura & fire show dinner.',
      },
      {
        day: 'Day 4',
        title: 'Abu Dhabi Grand Mosque & Ferrari World',
        time: '9:00 AM – 7:30 PM',
        meals: ['Breakfast'],
        detail:
          'Full-day guided excursion to Sheikh Zayed Grand Mosque and Yas Island.',
      },
      {
        day: 'Day 5',
        title: 'Gold Souk & Departure',
        time: '9:00 AM – 2:00 PM',
        meals: ['Breakfast'],
        detail:
          'Morning shopping at Dubai Frame / Gold Souk before airport drop.',
      },
    ],
    unitType: 'person',
    unitLabel: 'Adult Travelers',
    unitSub: 'Visa & excursions included',
    isInternational: true,
  },
];

function countByCategory(filter: 'all' | 'spiritual' | 'hills' | 'college' | 'heritage'): string {
  const n =
    filter === 'all'
      ? TOUR_PACKAGES.length
      : TOUR_PACKAGES.filter((p) => p.catalogCategories.includes(filter)).length;
  return `${n} ${n === 1 ? 'Tour' : 'Tours'}`;
}

export const POPULAR_CATEGORY_CARDS = [
  {
    id: 'cat-all',
    title: 'All Tour Packages',
    count: countByCategory('all'),
    filter: 'all' as const,
    image: STITCH_IMAGES.jaipurHeritage,
    alt: 'India Heritage Tour Packages',
  },
  {
    id: 'cat-spiritual',
    title: 'Spiritual Circuits',
    count: countByCategory('spiritual'),
    filter: 'spiritual' as const,
    image: STITCH_IMAGES.southTemple,
    alt: 'Spiritual and Divine Circuit Packages',
  },
  {
    id: 'cat-honeymoon',
    title: 'Honeymoon Packages',
    count: countByCategory('hills'),
    filter: 'hills' as const,
    image: STITCH_IMAGES.kashmirDal,
    alt: 'Honeymoon and Hill Station Packages',
  },
  {
    id: 'cat-group',
    title: 'Group Departures',
    count: countByCategory('college'),
    filter: 'college' as const,
    image: STITCH_IMAGES.familyGroup,
    alt: 'Family and Group Departure Packages',
  },
  {
    id: 'cat-educational',
    title: 'Educational Tours',
    count: countByCategory('heritage'),
    filter: 'heritage' as const,
    image: STITCH_IMAGES.collegeTrek,
    alt: 'College and Educational Tour Packages',
  },
];

export const TRAVEL_REELS = [
  {
    id: 'reel-kashi',
    title: 'Kashi Ganga Aarti',
    packageId: 'family-yatra',
    image: STITCH_IMAGES.varanasiAarti,
    alt: 'Evening Ganga Aarti in Varanasi',
  },
  {
    id: 'reel-kerala',
    title: 'Alleppey Dawn',
    packageId: 'kerala-escape',
    image: STITCH_IMAGES.keralaBackwaters,
    alt: 'Alleppey dawn houseboat cruise in Kerala',
  },
  {
    id: 'reel-heritage',
    title: 'Royal Heritage Trail',
    packageId: 'hampi-heritage',
    image: STITCH_IMAGES.hampiRuins,
    alt: 'Golden hour over carved heritage temples',
  },
  {
    id: 'reel-manali',
    title: 'Manali Snow Trek',
    packageId: 'manali-volvo',
    image: STITCH_IMAGES.collegeTrek,
    alt: 'College friends group trek in Manali mountains',
  },
];

export const HOME_TESTIMONIALS = [
  {
    initials: 'PD',
    name: 'Pranav Deshmukh',
    trip: 'Kullu–Manali Volvo · Nagpur',
    quote:
      '“Booked the Manali Luxury tier for our honeymoon through Traveyto. From Delhi Volvo boarding to Solang Valley and the candlelight dinner, every single transfer ran on time.”',
    tone: 'primary' as const,
  },
  {
    initials: 'SK',
    name: 'Sunita Kulkarni',
    trip: 'Kashi & Ayodhya Yatra · Pune',
    quote:
      '“Organized a 12-member family yatra with senior citizens. Traveyto arranged ground-floor rooms, pure satvik meals, and peaceful evening Ganga Aarti boat seating.”',
    tone: 'secondary' as const,
  },
  {
    initials: 'RV',
    name: 'Rohan Verma',
    trip: 'Goa College Group · Nagpur',
    quote:
      '“Our 45-student college excursion to Goa was seamless. Great beachside stay, well-coordinated sightseeing, and quick support on WhatsApp throughout the trip.”',
    tone: 'primary' as const,
  },
];

export const HOLIDAY_TESTIMONIALS = [
  {
    tag: 'Honeymoon',
    name: 'Arjun & Divya',
    city: 'From Chennai',
    quote:
      '“Our Bali honeymoon was effortless. Private pool villa in Uluwatu, zero hidden costs, and WhatsApp support checked in every morning.”',
  },
  {
    tag: 'College / IV',
    name: 'Rohan Deshmukh',
    city: 'From Nagpur',
    quote:
      '“Organized a 48-student Jaipur & Agra industrial visit. Clean AC coaches, safe heritage stays, and transparent per-student billing.”',
  },
  {
    tag: 'Family',
    name: 'Meenakshi Iyer',
    city: 'From Bengaluru',
    quote:
      '“Booked Kerala & Munnar for 10 family members including grandparents. Ground-floor rooms and unhurried sightseeing made all the difference.”',
  },
];

export function getPackageById(id: string): TourPackage {
  return TOUR_PACKAGES.find((p) => p.id === id) ?? TOUR_PACKAGES[0];
}
