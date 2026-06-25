import mongoose from "mongoose";
import { config } from "dotenv";
import { DB_NAME } from "../utils/constant.js";
import Partner from "../models/partner.model.js";
import Listing from "../models/listing.model.js";

config({ path: "./.env" });

const seedListings = async () => {
  try {
    const mongoUri = `${process.env.MONGODB_URI}/${DB_NAME}`;
    console.log("Connecting to Database...");
    await mongoose.connect(mongoUri);
    console.log("Connected successfully!");

    // 1. Fetch the verified partners from DB
    const grandPlaza = await Partner.findOne({ email: "hotel.grandplaza@gmail.com" });
    const alpineAdventures = await Partner.findOne({ email: "alpine.adventures@gmail.com" });
    const saffronBistro = await Partner.findOne({ email: "saffron.bistro@gmail.com" });
    const zenRetreats = await Partner.findOne({ email: "zen.retreats@gmail.com" });

    if (!grandPlaza || !alpineAdventures || !saffronBistro || !zenRetreats) {
      console.error("Missing one or more required partners. Please run partner seeder first: npm run db:seed");
      await mongoose.disconnect();
      return;
    }

    // 2. Clear existing listings
    console.log("Clearing existing listings...");
    await Listing.deleteMany({});

    // 3. Reset partners' listings counters
    console.log("Resetting partners listings count to 0...");
    await Partner.updateMany({}, { listings: 0 });

    const dummyListings = [
      // ==========================================
      // TRAVEL CATEGORY (8 Records) - Partner: alpineAdventures
      // ==========================================
      {
        partnerId: alpineAdventures._id,
        category: "travel",
        listingImage: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&auto=format&fit=crop",
        country: "Switzerland",
        city: "Zermatt",
        rating: 4.9,
        price: 120000,
        offerPrice: 105000,
        duration: "5N/6D",
        overview: "A breathtaking 5-night Alpine tour covering Swiss peaks, glacier express, and luxury mountain chalet stays.",
        gallery: [
          "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&auto=format&fit=crop",
          "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=800&auto=format&fit=crop"
        ],
        status: "Published",
        travelDetails: {
          itinerary: [
            { id: 1, title: "Arrival in Zurich & Train to Zermatt", description: "Arrive at Zurich Airport. Board the scenic mountain railway to Zermatt. Check in at your luxury chalet." },
            { id: 2, title: "Matterhorn Glacier Paradise Tour", description: "Ride the highest cable car in Europe to the Glacier Paradise. Experience stunning panoramic views." },
            { id: 3, title: "Glacier Express to St. Moritz", description: "Embark on the legendary Glacier Express train ride across spectacular valleys and peaks." },
            { id: 4, title: "Skiing or Hiking in St. Moritz", description: "Enjoy a day of outdoor alpine activities or relax in the thermal spas." },
            { id: 5, title: "Zurich Exploration & Farewell Dinner", description: "Return to Zurich for a city tour and a traditional Swiss cheese fondue dinner." }
          ],
          inclusions: ["5-star chalet stays", "All train transfers with Swiss Travel Pass", "Daily breakfast & 3 gourmet dinners"],
          exclusions: ["International flights", "Ski equipment rental", "Personal shopping expenses"]
        }
      },
      {
        partnerId: alpineAdventures._id,
        category: "travel",
        listingImage: "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?w=800&auto=format&fit=crop",
        country: "Japan",
        city: "Tokyo",
        rating: 4.8,
        price: 150000,
        offerPrice: 135000,
        duration: "6N/7D",
        overview: "Explore the futuristic neon streets, ancient shrines, and spectacular culinary delights of Tokyo and Kyoto.",
        gallery: [
          "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=800&auto=format&fit=crop",
          "https://images.unsplash.com/photo-1490761668535-314704377bb9?w=800&auto=format&fit=crop"
        ],
        status: "Published",
        travelDetails: {
          itinerary: [
            { id: 1, title: "Welcome to Tokyo", description: "Arrive in Tokyo. Airport transfer to hotel in Shinjuku. Evening free to explore." },
            { id: 2, title: "Senso-ji Temple & Shibuya Crossing", description: "Visit Tokyo's oldest temple, then witness the famous scramble crossing at Shibuya." },
            { id: 3, title: "Mt. Fuji Day Trip", description: "Travel to Lake Kawaguchiko for breathtaking views of Mount Fuji, followed by a hot spring bath." },
            { id: 4, title: "Bullet Train to Kyoto", description: "Board the Shinkansen to Kyoto. Walk through the magical Fushimi Inari Torii gates." },
            { id: 5, title: "Bamboo Grove & Golden Pavilion", description: "Visit the Arashiyama Bamboo Grove and the stunning Kinkaku-ji temple." },
            { id: 6, title: "Traditional Tea Ceremony & Gion Tour", description: "Participate in a matcha tea ceremony. Explore the historic geisha district of Gion." }
          ],
          inclusions: ["4-star boutique hotels", "7-Day JR Pass (Ordinary Class)", "Guided city tours", "Daily breakfast & standard transfers"],
          exclusions: ["Visa processing fees", "Meals not specified", "Bullet train seat upgrade"]
        }
      },
      {
        partnerId: alpineAdventures._id,
        category: "travel",
        listingImage: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800&auto=format&fit=crop",
        country: "France",
        city: "Paris",
        rating: 4.7,
        price: 180000,
        offerPrice: 165000,
        duration: "4N/5D",
        overview: "Indulge in a romantic Paris escape featuring private Eiffel Tower access, museum passes, and Seine River cruises.",
        gallery: [
          "https://images.unsplash.com/photo-1508873696983-2df519f0397e?w=800&auto=format&fit=crop",
          "https://images.unsplash.com/photo-1499856871958-5b9647a64dbd?w=800&auto=format&fit=crop"
        ],
        status: "Published",
        travelDetails: {
          itinerary: [
            { id: 1, title: "Arrival & Seine Cruise", description: "Check in at your hotel. Enjoy a champagne sunset cruise along the Seine River." },
            { id: 2, title: "Louvre Museum & Notre Dame", description: "Skip the line at the Louvre with a private art historian. Walk past Notre Dame." },
            { id: 3, title: "Versailles Palace Royal Tour", description: "Take a day trip to the Palace of Versailles and wander through its majestic gardens." },
            { id: 4, title: "Montmartre & Eiffel Tower Dinner", description: "Explore the bohemian artist quarter of Montmartre. Dine on the Eiffel Tower's first floor." }
          ],
          inclusions: ["Charming hotel near Champs-Élysées", "Museum Pass (48 Hours)", "Eiffel Tower gourmet dinner", "Seine Cruise ticket"],
          exclusions: ["Flights", "Lunch and drinks", "Gratuities for guides"]
        }
      },
      {
        partnerId: alpineAdventures._id,
        category: "travel",
        listingImage: "https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=800&auto=format&fit=crop",
        country: "Italy",
        city: "Rome",
        rating: 4.8,
        price: 110000,
        offerPrice: 95000,
        duration: "5N/6D",
        overview: "Step back in time to explore the Colosseum, Vatican Museums, and beautiful historic quarters of Rome.",
        gallery: [
          "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=800&auto=format&fit=crop",
          "https://images.unsplash.com/photo-1515542622106-78bda8ba0e5b?w=800&auto=format&fit=crop"
        ],
        status: "Published",
        travelDetails: {
          itinerary: [
            { id: 1, title: "Welcome to the Eternal City", description: "Arrive in Rome, transfer to your hotel, and enjoy a traditional Roman pasta dinner." },
            { id: 2, title: "Colosseum & Roman Forum VIP Tour", description: "Walk through the Gladiator's gate and tour the ruins of the Roman Empire." },
            { id: 3, title: "Vatican City & Sistine Chapel", description: "Behold Michelangelo's masterpiece and St. Peter's Basilica with early-access entry." },
            { id: 4, title: "Trevi Fountain & Spanish Steps", description: "Stroll through Piazza Navona, toss a coin in Trevi Fountain, and climb the Spanish Steps." },
            { id: 5, title: "Pizza & Gelato Making Masterclass", description: "Learn how to make authentic Roman thin-crust pizza from a local Pizzaiolo." }
          ],
          inclusions: ["Historic center hotel stays", "All VIP skip-the-line entrance tickets", "Cooking masterclass & dinner"],
          exclusions: ["City tourist taxes", "Public transport tickets", "Travel insurance"]
        }
      },
      {
        partnerId: alpineAdventures._id,
        category: "travel",
        listingImage: "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=800&auto=format&fit=crop",
        country: "USA",
        city: "New York",
        rating: 4.6,
        price: 210000,
        offerPrice: 190000,
        duration: "6N/7D",
        overview: "Experience the vibrant energy of the Big Apple with Broadway shows, skyscraper views, and Central Park excursions.",
        gallery: [
          "https://images.unsplash.com/photo-1485871981521-5b1fd3805eee?w=800&auto=format&fit=crop",
          "https://images.unsplash.com/photo-1534430480872-3498386e7a0c?w=800&auto=format&fit=crop"
        ],
        status: "Published",
        travelDetails: {
          itinerary: [
            { id: 1, title: "Manhattan Arrival", description: "Check in to your Midtown hotel. Take a nighttime stroll around Times Square." },
            { id: 2, title: "Statue of Liberty & Wall Street", description: "Take the ferry to Liberty Island, followed by a walking tour of the Financial District." },
            { id: 3, title: "Top of the Rock & Central Park", description: "Catch epic skyline views from Rockefeller Center. Rent a bike to explore Central Park." },
            { id: 4, title: "Museum of Modern Art & Broadway", description: "Spend your afternoon at MoMA. Attend an award-winning Broadway musical in the evening." },
            { id: 5, title: "Brooklyn Bridge & DUMBO", description: "Walk across the iconic Brooklyn Bridge and explore DUMBO's scenic waterfront." }
          ],
          inclusions: ["4-star hotel in Times Square", "Broadway show ticket", "Statue of Liberty ferry pass", "NYC CityPASS"],
          exclusions: ["Flights", "Airport transfers", "Daily lunches"]
        }
      },
      {
        partnerId: alpineAdventures._id,
        category: "travel",
        listingImage: "https://images.unsplash.com/photo-1504893524553-ac55fce698be?w=800&auto=format&fit=crop",
        country: "Iceland",
        city: "Reykjavík",
        rating: 4.9,
        price: 250000,
        offerPrice: 230000,
        duration: "7N/8D",
        overview: "A winter wonderland adventure through Iceland's Golden Circle, black sand beaches, and the Northern Lights.",
        gallery: [
          "https://images.unsplash.com/photo-1476610182048-b716b8518aae?w=800&auto=format&fit=crop",
          "https://images.unsplash.com/photo-1529963183134-61a90db47eaf?w=800&auto=format&fit=crop"
        ],
        status: "Published",
        travelDetails: {
          itinerary: [
            { id: 1, title: "Blue Lagoon Soak", description: "Arrive in Keflavík and head straight to soak in the geothermal waters of the Blue Lagoon." },
            { id: 2, title: "Golden Circle Tour", description: "Visit Thingvellir National Park, Geysir geothermal area, and Gullfoss waterfall." },
            { id: 3, title: "Southern Waterfalls & Black Sand Beach", description: "Marvel at Seljalandsfoss, Skógafoss, and the black volcanic sand beach of Reynisfjara." },
            { id: 4, title: "Glacier Hike & Ice Cave Exploration", description: "Put on crampons and hike Vatnajökull glacier, exploring a natural blue ice cave." },
            { id: 5, title: "Jökulsárlón Glacier Lagoon", description: "Watch icebergs float out to sea at Diamond Beach. Evening hunt for Aurora Borealis." }
          ],
          inclusions: ["Luxury lodge stays", "4x4 Superjeep guided tours", "Blue Lagoon premium entry", "Northern Lights expedition"],
          exclusions: ["International flights", "Lunch and alcoholic drinks", "Thermal gear purchase"]
        }
      },
      {
        partnerId: alpineAdventures._id,
        category: "travel",
        listingImage: "https://images.unsplash.com/photo-1516426122078-c23e76319801?w=800&auto=format&fit=crop",
        country: "South Africa",
        city: "Cape Town",
        rating: 4.8,
        price: 170000,
        offerPrice: 155000,
        duration: "6N/7D",
        overview: "Witness the spectacular Table Mountain, tour lush Winelands, and go on a Big Five wildlife safari.",
        gallery: [
          "https://images.unsplash.com/photo-1580618672591-eb180b1a973f?w=800&auto=format&fit=crop",
          "https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?w=800&auto=format&fit=crop"
        ],
        status: "Published",
        travelDetails: {
          itinerary: [
            { id: 1, title: "Arrival & Table Mountain", description: "Arrive in Cape Town. Ride the revolving cableway to the summit of Table Mountain." },
            { id: 2, title: "Cape Peninsula & Penguins", description: "Drive along Chapman's Peak to Cape Point and visit the African penguin colony at Boulders Beach." },
            { id: 3, title: "Stellenbosch Wine Tasting", description: "Enjoy a luxury wine-tasting tram tour through historic Stellenbosch vineyards." },
            { id: 4, title: "Transfer to Private Game Reserve", description: "Fly or drive to a luxurious safari lodge. Afternoon game drive in search of lions." },
            { id: 5, title: "Sunrise Safari & Spa", description: "Start the day with a sunrise game drive, followed by wellness treatments at the lodge." }
          ],
          inclusions: ["Boutique hotel & luxury safari lodge", "All private game drives", "Premium wine tasting ticket", "Airport transfers"],
          exclusions: ["Flights", "National park entry fees", "Personal expenditures"]
        }
      },
      {
        partnerId: alpineAdventures._id,
        category: "travel",
        listingImage: "https://images.unsplash.com/photo-1505118380757-91f5f5632de0?w=800&auto=format&fit=crop",
        country: "Maldives",
        city: "Malé",
        rating: 4.9,
        price: 320000,
        offerPrice: 295000,
        duration: "5N/6D",
        overview: "Unwind at a private overwater villa surrounded by turquoise waters, coral reefs, and pristine white sands.",
        gallery: [
          "https://images.unsplash.com/photo-1439066615861-d1af74d74000?w=800&auto=format&fit=crop",
          "https://images.unsplash.com/photo-1543731068-7e0f5beff43a?w=800&auto=format&fit=crop"
        ],
        status: "Published",
        travelDetails: {
          itinerary: [
            { id: 1, title: "Speedboat or Seaplane Transfer", description: "Arrive in Male. Fly via seaplane to your private island resort. Check into your water villa." },
            { id: 2, title: "House Reef Snorkeling", description: "Explore the resort's vibrant house reef. Swim alongside sea turtles and harmless reef sharks." },
            { id: 3, title: "Private Sandbank Picnic", description: "Spend your afternoon on a secluded sandbank with a private chef serving a fresh seafood grill." },
            { id: 4, title: "Sunset Dolphin Cruise", description: "Board a traditional Dhoni boat and watch hundreds of spinner dolphins jump in the sunset." },
            { id: 5, title: "Spa & Dinner Under the Stars", description: "Enjoy a relaxing couples massage followed by a candlelit dinner on the beach." }
          ],
          inclusions: ["Overwater Pool Villa stays", "Roundtrip seaplane transfers", "All-inclusive meal plan", "Dolphin cruise & snorkeling gear"],
          exclusions: ["Motorized water sports", "Premium alcohol brands", "Souvenirs"]
        }
      },

      // ==========================================
      // HOTEL CATEGORY (8 Records) - Partner: grandPlaza
      // ==========================================
      {
        partnerId: grandPlaza._id,
        category: "hotel",
        listingImage: "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&auto=format&fit=crop",
        country: "Indonesia",
        city: "Bali",
        rating: 4.8,
        price: 15000,
        offerPrice: 13500,
        duration: "1 Night",
        overview: "Experience absolute beachfront luxury with private pool villas, stunning ocean sunsets, and world-class hospitality.",
        gallery: [
          "https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800&auto=format&fit=crop",
          "https://images.unsplash.com/photo-1439066615861-d1af74d74000?w=800&auto=format&fit=crop"
        ],
        status: "Published",
        hotelDetails: {
          amenities: ["Free High Speed WiFi", "Fitness Center", "Indoor Pool", "Spa", "Valet Parking", "4 Restaurants & 2 bars"],
          rooms: [
            {
              type: "Ocean View Deluxe Suite",
              price: 15000,
              capacity: 2,
              description: "King-sized bed with panoramic ocean views, private jacuzzi, and butler service.",
              image: "https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800&auto=format&fit=crop"
            },
            {
              type: "Presidential Private Pool Villa",
              price: 35000,
              capacity: 4,
              description: "Two-bedroom private villa with infinity pool overlooking the beach.",
              image: "https://images.unsplash.com/photo-1584132967334-10e028bd69f7?w=800&auto=format&fit=crop"
            }
          ]
        }
      },
      {
        partnerId: grandPlaza._id,
        category: "hotel",
        listingImage: "https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800&auto=format&fit=crop",
        country: "Japan",
        city: "Tokyo",
        rating: 4.9,
        price: 45000,
        offerPrice: 40000,
        duration: "1 Night",
        overview: "An oasis of calm high above the busy Tokyo streets. Features minimal Japanese design and panoramic views of Mt. Fuji.",
        gallery: [
          "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&auto=format&fit=crop",
          "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800&auto=format&fit=crop"
        ],
        status: "Published",
        hotelDetails: {
          amenities: ["High Speed WiFi", "Sky Lounge Bar", "Michelin Star Restaurant", "Hot Spring Onsen", "Concierge Service"],
          rooms: [
            {
              type: "Skyline King Room",
              price: 45000,
              capacity: 2,
              description: "Elegant king room with floor-to-ceiling windows showing Shinjuku skyline.",
              image: "https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800&auto=format&fit=crop"
            },
            {
              type: "Traditional Ryokan Suite",
              price: 75000,
              capacity: 3,
              description: "Tatami mats, futon bedding, private Hinoki wood bath, and Kaiseki in-room dining.",
              image: "https://images.unsplash.com/photo-1591088398332-8a7791972843?w=800&auto=format&fit=crop"
            }
          ]
        }
      },
      {
        partnerId: grandPlaza._id,
        category: "hotel",
        listingImage: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&auto=format&fit=crop",
        country: "France",
        city: "Paris",
        rating: 4.8,
        price: 65000,
        offerPrice: 60000,
        duration: "1 Night",
        overview: "Luxurious Parisian landmark hotel situated on the prestigious Avenue Montaigne. Classic French decors and pastries.",
        gallery: [
          "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&auto=format&fit=crop",
          "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&auto=format&fit=crop"
        ],
        status: "Published",
        hotelDetails: {
          amenities: ["Luxury Spa & Hammam", "Courtyard Garden Cafe", "24/7 Room Service", "Eiffel Tower Valet View", "Champagne Bar"],
          rooms: [
            {
              type: "Champs-Élysées Classic Room",
              price: 65000,
              capacity: 2,
              description: "High ceilings, crystal chandeliers, antique writing desk, and marble bathroom.",
              image: "https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=800&auto=format&fit=crop"
            },
            {
              type: "Eiffel View Grand Suite",
              price: 120000,
              capacity: 2,
              description: "Signature suite with direct, unobstructed views of the Eiffel Tower from your bed.",
              image: "https://images.unsplash.com/photo-1505691938895-1758d7feb511?w=800&auto=format&fit=crop"
            }
          ]
        }
      },
      {
        partnerId: grandPlaza._id,
        category: "hotel",
        listingImage: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&auto=format&fit=crop",
        country: "USA",
        city: "New York",
        rating: 4.7,
        price: 35000,
        offerPrice: 32000,
        duration: "1 Night",
        overview: "Vibrant high-rise hotel in the heart of Manhattan. Offers a rooftop swimming pool and trendy cocktail lounge.",
        gallery: [
          "https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800&auto=format&fit=crop"
        ],
        status: "Published",
        hotelDetails: {
          amenities: ["Rooftop Heated Pool", "24-Hour Fitness Gym", "Pet Friendly Rooms", "Artisan Coffee Shop", "Free WiFi"],
          rooms: [
            {
              type: "Manhattan Superior Room",
              price: 35000,
              capacity: 2,
              description: "Plush queen bed, workspace, and glass shower in the center of the city.",
              image: "https://images.unsplash.com/photo-1611891404724-5f9944eb1a56?w=800&auto=format&fit=crop"
            },
            {
              type: "Empire Penthouse Suite",
              price: 85000,
              capacity: 4,
              description: "Top-floor penthouse with private balcony overlooking the Empire State Building.",
              image: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800&auto=format&fit=crop"
            }
          ]
        }
      },
      {
        partnerId: grandPlaza._id,
        category: "hotel",
        listingImage: "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800&auto=format&fit=crop",
        country: "UK",
        city: "London",
        rating: 4.8,
        price: 40000,
        offerPrice: 37000,
        duration: "1 Night",
        overview: "A majestic historic boutique hotel in Westminster. Combines Edwardian charm with modern technological luxuries.",
        gallery: [
          "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&auto=format&fit=crop"
        ],
        status: "Published",
        hotelDetails: {
          amenities: ["English High Tea Room", "Whisky Library Bar", "Butler Service", "Fitness Center", "Meeting Rooms"],
          rooms: [
            {
              type: "Westminster Executive King",
              price: 40000,
              capacity: 2,
              description: "Comfortable King bed, bespoke leather furnishings, and luxury rainfall shower.",
              image: "https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800&auto=format&fit=crop"
            },
            {
              type: "The Royal Suite",
              price: 90000,
              capacity: 4,
              description: "Opulent two-bedroom suite with a private dining room and complimentary chauffeur service.",
              image: "https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800&auto=format&fit=crop"
            }
          ]
        }
      },
      {
        partnerId: grandPlaza._id,
        category: "hotel",
        listingImage: "https://images.unsplash.com/photo-1584132967334-10e028bd69f7?w=800&auto=format&fit=crop",
        country: "Switzerland",
        city: "Zermatt",
        rating: 4.9,
        price: 50000,
        offerPrice: 45000,
        duration: "1 Night",
        overview: "A premium alpine lodge offering ski-in/ski-out access, wood-burning fireplaces, and a heated outdoor pool facing the Matterhorn.",
        gallery: [
          "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&auto=format&fit=crop"
        ],
        status: "Published",
        hotelDetails: {
          amenities: ["Ski Rental Shop", "Matterhorn View Sauna", "Heated Pool", "Michelin Star Grill", "Fireplace Lounge"],
          rooms: [
            {
              type: "Alpine Chalet Double",
              price: 50000,
              capacity: 2,
              description: "Rustic timber walls, stone fireplace, and balcony with mountain views.",
              image: "https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=800&auto=format&fit=crop"
            },
            {
              type: "Glacier Signature Suite",
              price: 100000,
              capacity: 4,
              description: "Grand family suite with private hot tub on the snowy terrace.",
              image: "https://images.unsplash.com/photo-1505691938895-1758d7feb511?w=800&auto=format&fit=crop"
            }
          ]
        }
      },
      {
        partnerId: grandPlaza._id,
        category: "hotel",
        listingImage: "https://images.unsplash.com/photo-1484154218962-a197022b5858?w=800&auto=format&fit=crop",
        country: "Greece",
        city: "Santorini",
        rating: 4.9,
        price: 55000,
        offerPrice: 50000,
        duration: "1 Night",
        overview: "Breathtaking white-washed cave suites perched on Oia cliffs. Offers panoramic Caldera views and private infinity plunge pools.",
        gallery: [
          "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&auto=format&fit=crop"
        ],
        status: "Published",
        hotelDetails: {
          amenities: ["Caldera View Infinity Pool", "Greek Wine Tasting Room", "Sunset Yoga Terrace", "Spa Massage Cave", "Free Airport Transfer"],
          rooms: [
            {
              type: "Traditional Caldera Cave Suite",
              price: 55000,
              capacity: 2,
              description: "Whitewashed dome suite with a private hot tub overlooking the Aegean Sea.",
              image: "https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800&auto=format&fit=crop"
            },
            {
              type: "Honeymoon Infinity Pool Suite",
              price: 110000,
              capacity: 2,
              description: "Features a private cave passage leading to a spectacular outdoor infinity plunge pool.",
              image: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800&auto=format&fit=crop"
            }
          ]
        }
      },
      {
        partnerId: grandPlaza._id,
        category: "hotel",
        listingImage: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&auto=format&fit=crop",
        country: "UAE",
        city: "Dubai",
        rating: 4.8,
        price: 75000,
        offerPrice: 70000,
        duration: "1 Night",
        overview: "A legendary desert sanctuary offering Bedouin-style suites, dune safaris, and private pools among golden sands.",
        gallery: [
          "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800&auto=format&fit=crop"
        ],
        status: "Published",
        hotelDetails: {
          amenities: ["Private Desert Pools", "Archery & Falconry", "Dune Dinner Theater", "Luxury Spa Pavilion", "Helipad Access"],
          rooms: [
            {
              type: "Bedouin Suite",
              price: 75000,
              capacity: 2,
              description: "Styled like a royal desert tent with a private temperature-controlled infinity pool.",
              image: "https://images.unsplash.com/photo-1611891404724-5f9944eb1a56?w=800&auto=format&fit=crop"
            },
            {
              type: "Royal Two-Bedroom Desert Villa",
              price: 180000,
              capacity: 6,
              description: "Massive private complex with separate quarters, full kitchen, and 24-hour butler service.",
              image: "https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800&auto=format&fit=crop"
            }
          ]
        }
      },

      // ==========================================
      // RESTAURANT CATEGORY (8 Records) - Partner: saffronBistro
      // ==========================================
      {
        partnerId: saffronBistro._id,
        category: "restaurant",
        listingImage: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&auto=format&fit=crop",
        country: "India",
        city: "Mumbai",
        rating: 4.7,
        price: 3500,
        offerPrice: 3000,
        duration: "3 Hours",
        overview: "Fine dining destination presenting modern Indian cuisine with traditional accents and an award-winning tasting menu.",
        gallery: [
          "https://images.unsplash.com/photo-1552566626-52f8b828add9?w=800&auto=format&fit=crop"
        ],
        status: "Published",
        restaurantDetails: {
          openingHours: [
            {
              days: "Monday - Friday",
              slots: [
                { open: "12:00", close: "15:30" },
                { open: "19:00", close: "23:00" }
              ]
            },
            {
              days: "Saturday - Sunday",
              slots: [
                { open: "12:00", close: "23:30" }
              ]
            }
          ],
          menuHighlights: [
            {
              name: "Signature Starters",
              items: [
                { name: "Truffle Galouti Kebab", price: 850 },
                { name: "Avocado Bhel", price: 650 }
              ]
            },
            {
              name: "Main Courses",
              items: [
                { name: "Lobster Moilee", price: 1850 },
                { name: "Jackfruit Biryani", price: 1100 }
              ]
            }
          ]
        }
      },
      {
        partnerId: saffronBistro._id,
        category: "restaurant",
        listingImage: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&auto=format&fit=crop",
        country: "Italy",
        city: "Rome",
        rating: 4.8,
        price: 4500,
        offerPrice: 4000,
        duration: "2 Hours",
        overview: "Charming family-run Trattoria in Trastevere offering hand-rolled pastas and famous Roman artichoke specialties.",
        gallery: [
          "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&auto=format&fit=crop"
        ],
        status: "Published",
        restaurantDetails: {
          openingHours: [
            {
              days: "Tuesday - Sunday",
              slots: [
                { open: "12:30", close: "15:00" },
                { open: "19:30", close: "23:30" }
              ]
            }
          ],
          menuHighlights: [
            {
              name: "Roman Classic Pastas",
              items: [
                { name: "Rigatoni alla Carbonara", price: 950 },
                { name: "Tonnarelli Cacio e Pepe", price: 850 }
              ]
            },
            {
              name: "Mains & Dolci",
              items: [
                { name: "Saltimbocca alla Romana", price: 1600 },
                { name: "Classic Tiramisu", price: 450 }
              ]
            }
          ]
        }
      },
      {
        partnerId: saffronBistro._id,
        category: "restaurant",
        listingImage: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=800&auto=format&fit=crop",
        country: "France",
        city: "Paris",
        rating: 4.9,
        price: 15000,
        offerPrice: 13500,
        duration: "3 Hours",
        overview: "A 3-star Michelin experience showcasing the beauty of organic heirloom vegetables and traditional French culinary technique.",
        gallery: [
          "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&auto=format&fit=crop"
        ],
        status: "Published",
        restaurantDetails: {
          openingHours: [
            {
              days: "Monday - Friday",
              slots: [
                { open: "19:30", close: "22:30" }
              ]
            }
          ],
          menuHighlights: [
            {
              name: "Tasting Menu Highlights",
              items: [
                { name: "Warm Beetroot Tart with Horseradish", price: 3200 },
                { name: "Slow-roasted Onion with Thyme & Butter", price: 2800 }
              ]
            },
            {
              name: "Chef's Specials",
              items: [
                { name: "Sole Meunière with Wild Mushrooms", price: 5500 },
                { name: "Grand Grand Marnier Soufflé", price: 1800 }
              ]
            }
          ]
        }
      },
      {
        partnerId: saffronBistro._id,
        category: "restaurant",
        listingImage: "https://images.unsplash.com/photo-1585938338392-50a59970d2ee?w=800&auto=format&fit=crop",
        country: "Japan",
        city: "Tokyo",
        rating: 4.9,
        price: 12000,
        offerPrice: 10500,
        duration: "2 Hours",
        overview: "An intimate, 8-seat sushi bar serving traditional Edomae-style sushi prepared by a third-generation sushi master.",
        gallery: [
          "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=800&auto=format&fit=crop"
        ],
        status: "Published",
        restaurantDetails: {
          openingHours: [
            {
              days: "Wednesday - Monday",
              slots: [
                { open: "17:30", close: "19:30" },
                { open: "20:00", close: "22:00" }
              ]
            }
          ],
          menuHighlights: [
            {
              name: "Omakase Pieces",
              items: [
                { name: "Otoro (Fatty Tuna) Nigiri", price: 1500 },
                { name: "Uni (Sea Urchin) Gunkan", price: 2000 }
              ]
            },
            {
              name: "Signature Sides",
              items: [
                { name: "Dashi Steamed Egg Custard", price: 800 },
                { name: "House-made Tamago", price: 500 }
              ]
            }
          ]
        }
      },
      {
        partnerId: saffronBistro._id,
        category: "restaurant",
        listingImage: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=800&auto=format&fit=crop",
        country: "Mexico",
        city: "Mexico City",
        rating: 4.6,
        price: 2500,
        offerPrice: 2000,
        duration: "2 Hours",
        overview: "Vibrant Mexican cantina focusing on organic heritage corn, mezcal pairings, and slow-cooked barbacoa tacos.",
        gallery: [
          "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=800&auto=format&fit=crop"
        ],
        status: "Published",
        restaurantDetails: {
          openingHours: [
            {
              days: "Daily",
              slots: [
                { open: "13:00", close: "23:00" }
              ]
            }
          ],
          menuHighlights: [
            {
              name: "Street & Heritage Tacos",
              items: [
                { name: "Slow-Braised Pork Carnitas (3 pcs)", price: 650 },
                { name: "Soft Rib Barbacoa on Blue Corn", price: 750 }
              ]
            },
            {
              name: "Mezcal & Appetizers",
              items: [
                { name: "Guacamole with Grasshoppers & Queso", price: 500 },
                { name: "Artisanal Mezcal Flight", price: 1200 }
              ]
            }
          ]
        }
      },
      {
        partnerId: saffronBistro._id,
        category: "restaurant",
        listingImage: "https://images.unsplash.com/photo-1544025162-d76694265947?w=800&auto=format&fit=crop",
        country: "USA",
        city: "New York",
        rating: 4.7,
        price: 8000,
        offerPrice: 7200,
        duration: "2.5 Hours",
        overview: "A premium Midtown steakhouse featuring USDA Prime dry-aged steaks, colossal shrimp cocktails, and a massive wine cellar.",
        gallery: [
          "https://images.unsplash.com/photo-1544025162-d76694265947?w=800&auto=format&fit=crop"
        ],
        status: "Published",
        restaurantDetails: {
          openingHours: [
            {
              days: "Daily",
              slots: [
                { open: "17:00", close: "23:30" }
              ]
            }
          ],
          menuHighlights: [
            {
              name: "Dry-Aged Steaks",
              items: [
                { name: "USDA Prime Porterhouse (For Two)", price: 6500 },
                { name: "Dry-aged Bone-in Ribeye", price: 3800 }
              ]
            },
            {
              name: "Sides & Seafood",
              items: [
                { name: "Creamed Spinach with Nutmeg", price: 600 },
                { name: "Colossal Shrimp Cocktail (4 pcs)", price: 1200 }
              ]
            }
          ]
        }
      },
      {
        partnerId: saffronBistro._id,
        category: "restaurant",
        listingImage: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800&auto=format&fit=crop",
        country: "France",
        city: "Lyon",
        rating: 4.7,
        price: 5000,
        offerPrice: 4500,
        duration: "2 Hours",
        overview: "A cozy traditional Lyonnaise Bouchon serving hearty, rich local classics like sausages, patés, and local Beaujolais wines.",
        gallery: [
          "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800&auto=format&fit=crop"
        ],
        status: "Published",
        restaurantDetails: {
          openingHours: [
            {
              days: "Monday - Saturday",
              slots: [
                { open: "12:00", close: "14:30" },
                { open: "19:00", close: "22:00" }
              ]
            }
          ],
          menuHighlights: [
            {
              name: "Bouchon Classics",
              items: [
                { name: "Pike Quenelle in Crayfish Sauce", price: 1400 },
                { name: "Pâté en Croûte Lyonnais", price: 900 }
              ]
            },
            {
              name: "Desserts & Wine",
              items: [
                { name: "Praline Tart with Cream", price: 500 },
                { name: "Pot of Local Beaujolais Red", price: 950 }
              ]
            }
          ]
        }
      },
      {
        partnerId: saffronBistro._id,
        category: "restaurant",
        listingImage: "https://images.unsplash.com/photo-1534080391025-a87b99c93b01?w=800&auto=format&fit=crop",
        country: "South Africa",
        city: "Cape Town",
        rating: 4.6,
        price: 6000,
        offerPrice: 5400,
        duration: "2.5 Hours",
        overview: "Stunning harbor views accompanied by a gourmet seafood platter, including oysters, rock lobsters, and mussels.",
        gallery: [
          "https://images.unsplash.com/photo-1534080391025-a87b99c93b01?w=800&auto=format&fit=crop"
        ],
        status: "Published",
        restaurantDetails: {
          openingHours: [
            {
              days: "Daily",
              slots: [
                { open: "12:00", close: "22:30" }
              ]
            }
          ],
          menuHighlights: [
            {
              name: "Fresh Catch & Platters",
              items: [
                { name: "Saffron Sea Platter (Lobster, Shrimp, Fish)", price: 2800 },
                { name: "Fresh Knysna Oysters (Half Dozen)", price: 900 }
              ]
            },
            {
              name: "Mains & Sides",
              items: [
                { name: "Grilled Cape Malay Prawn Curry", price: 1450 },
                { name: "Steamed Mussels in White Wine Cream", price: 950 }
              ]
            }
          ]
        }
      },

      // ==========================================
      // ACTIVITY CATEGORY (8 Records) - Partner: zenRetreats
      // ==========================================
      {
        partnerId: zenRetreats._id,
        category: "activity",
        listingImage: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800&auto=format&fit=crop",
        country: "Indonesia",
        city: "Ubud",
        rating: 4.9,
        price: 5000,
        offerPrice: 4500,
        duration: "Half Day",
        overview: "A restorative half-day wellness experience including sound healing, guided meditation, and organic lunch amidst rice terraces.",
        gallery: [
          "https://images.unsplash.com/photo-1545205597-3d9d02c29597?w=800&auto=format&fit=crop"
        ],
        status: "Published",
        activityDetails: {
          itinerary: [
            {
              id: 1,
              time: "08:00",
              title: "Morning Vinyasa Flow",
              description: "Wake up your body with a gentle yoga session overlooking the jungle canyon.",
              whatsIncluded: ["Yoga mat", "Herbal tea"]
            },
            {
              id: 2,
              time: "09:30",
              title: "Tibetan Sound Bath",
              description: "Immerse in deep relaxation with healing frequencies of Tibetan singing bowls.",
              whatsIncluded: ["Eye mask", "Meditation pillow"]
            },
            {
              id: 3,
              time: "11:30",
              title: "Farm-to-Table Organic Lunch",
              description: "Gourmet multi-course vegan/vegetarian lunch prepared by our resident chef.",
              whatsIncluded: ["Multi-course lunch", "Fresh coconut juice"]
            }
          ]
        }
      },
      {
        partnerId: zenRetreats._id,
        category: "activity",
        listingImage: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&auto=format&fit=crop",
        country: "Indonesia",
        city: "Bali",
        rating: 4.8,
        price: 8000,
        offerPrice: 7200,
        duration: "5 Hours",
        overview: "Explore the magical underwater world of Nusa Penida. Dive with majestic Manta Rays and vibrant coral gardens.",
        gallery: [
          "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&auto=format&fit=crop"
        ],
        status: "Published",
        activityDetails: {
          itinerary: [
            {
              id: 1,
              time: "07:30",
              title: "Speedboat to Nusa Penida",
              description: "Depart from Sanur beach via fast boat. Safety briefing and gear fitting.",
              whatsIncluded: ["Fast boat ticket", "Snorkeling/Diving gear"]
            },
            {
              id: 2,
              time: "09:00",
              title: "Diving at Manta Point",
              description: "First guided dive. Swim beside giant manta rays in their natural cleaning station.",
              whatsIncluded: ["PADI Instructor guide", "Oxygen tanks"]
            },
            {
              id: 3,
              time: "11:00",
              title: "Crystal Bay Drift Dive",
              description: "Second dive in crystal clear waters showing schooling tropical fish and macro life.",
              whatsIncluded: ["Bottled water", "Fresh towel"]
            }
          ]
        }
      },
      {
        partnerId: zenRetreats._id,
        category: "activity",
        listingImage: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&auto=format&fit=crop",
        country: "Turkey",
        city: "Cappadocia",
        rating: 4.9,
        price: 18000,
        offerPrice: 16500,
        duration: "3 Hours",
        overview: "Float gently above the volcanic fairy chimneys and valleys of Cappadocia in a hot air balloon at sunrise.",
        gallery: [
          "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&auto=format&fit=crop"
        ],
        status: "Published",
        activityDetails: {
          itinerary: [
            {
              id: 1,
              time: "04:30",
              title: "Early Morning Hotel Pick-up",
              description: "Transfer to launch site in comfortable air-conditioned van. Enjoy coffee & light snacks.",
              whatsIncluded: ["Hotel transfer", "Morning snacks & tea"]
            },
            {
              id: 2,
              time: "05:30",
              title: "Sunrise Flight over Chimneys",
              description: "Ascend to 3,000 feet. Enjoy breathtaking views of hot air balloons filling the Turkish sky.",
              whatsIncluded: ["1-hour flight ticket", "Pilot narration"]
            },
            {
              id: 3,
              time: "06:45",
              title: "Champagne Toast & Flight Certificate",
              description: "Celebrate landing with a traditional sparkling wine toast and custom certificate.",
              whatsIncluded: ["Sparkling wine/juice", "Flight certificate card"]
            }
          ]
        }
      },
      {
        partnerId: zenRetreats._id,
        category: "activity",
        listingImage: "https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=800&auto=format&fit=crop",
        country: "Italy",
        city: "Florence",
        rating: 4.8,
        price: 9000,
        offerPrice: 8000,
        duration: "4 Hours",
        overview: "Learn to prepare fresh hand-rolled pasta, rich ragù sauce, and cream-filled tiramisu in a beautiful Florence kitchen.",
        gallery: [
          "https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=800&auto=format&fit=crop"
        ],
        status: "Published",
        activityDetails: {
          itinerary: [
            {
              id: 1,
              time: "10:00",
              title: "Local Market Food Shopping",
              description: "Walk through Sant'Ambrogio market to select fresh tomatoes, herbs, and local cheeses.",
              whatsIncluded: ["Market entry", "Ingredient tastings"]
            },
            {
              id: 2,
              time: "11:30",
              title: "Pasta & Tiramisu Cooking Session",
              description: "Knead and roll dough to shape Ravioli and Tagliatelle under a chef's guidance.",
              whatsIncluded: ["Chef instruction", "Cooking apron & tools"]
            },
            {
              id: 3,
              time: "13:00",
              title: "Lunch with Chianti Wine",
              description: "Sit down to enjoy the fruits of your labor paired with premium Tuscan Chianti wines.",
              whatsIncluded: ["Full lunch meal", "Tuscan wine & espresso"]
            }
          ]
        }
      },
      {
        partnerId: zenRetreats._id,
        category: "activity",
        listingImage: "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=800&auto=format&fit=crop",
        country: "USA",
        city: "Napa Valley",
        rating: 4.7,
        price: 12000,
        offerPrice: 11000,
        duration: "6 Hours",
        overview: "Tour historic estates, walk through grape vineyards, and taste award-winning Cabernet Sauvignons in Napa Valley.",
        gallery: [
          "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=800&auto=format&fit=crop"
        ],
        status: "Published",
        activityDetails: {
          itinerary: [
            {
              id: 1,
              time: "09:30",
              title: "Estates Tour & History",
              description: "Arrive at our first castle winery. Walk the aging caves and learn about fermentation.",
              whatsIncluded: ["Cave tour access", "Private guide"]
            },
            {
              id: 2,
              time: "11:30",
              title: "Vineyard Wine & Cheese Tasting",
              description: "Sit outdoors looking at rolling hills. Taste 5 reserve wines with local cheeses.",
              whatsIncluded: ["Wine tasting (5 varieties)", "Cheese board platter"]
            },
            {
              id: 3,
              time: "13:30",
              title: "Gourmet Garden Lunch",
              description: "3-course gourmet bistro lunch prepared with ingredients grown right in Napa Valley.",
              whatsIncluded: ["3-course lunch", "Fresh fruit dessert"]
            }
          ]
        }
      },
      {
        partnerId: zenRetreats._id,
        category: "activity",
        listingImage: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&auto=format&fit=crop",
        country: "Japan",
        city: "Fujinomiya",
        rating: 4.9,
        price: 15000,
        offerPrice: 13500,
        duration: "1 Day",
        overview: "Embark on a guided historic trek along the Fujinomiya trail of Mt. Fuji. Complete with scenic shrines and mountain lunch.",
        gallery: [
          "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&auto=format&fit=crop"
        ],
        status: "Published",
        activityDetails: {
          itinerary: [
            {
              id: 1,
              time: "07:00",
              title: "Meet at Shinkansen Station",
              description: "Meet your expert mountain guide. Distribute gear, trekking poles, and portable oxygen.",
              whatsIncluded: ["Trekking poles rental", "Trek safety kit"]
            },
            {
              id: 2,
              time: "08:30",
              title: "Ascent through Forest to Station 5",
              description: "Begin hiking on volcanic trail. Marvel at clouds floating below you.",
              whatsIncluded: ["English mountain guide", "Trail permits"]
            },
            {
              id: 3,
              time: "12:00",
              title: "Bento Box Lunch at Shrine",
              description: "Enjoy a traditional Japanese bento lunch at a small mountain shrine.",
              whatsIncluded: ["Bento box lunch", "Warm green tea flask"]
            }
          ]
        }
      },
      {
        partnerId: zenRetreats._id,
        category: "activity",
        listingImage: "https://images.unsplash.com/photo-1502680390469-be75c86b636f?w=800&auto=format&fit=crop",
        country: "USA",
        city: "Maui",
        rating: 4.8,
        price: 6500,
        offerPrice: 6000,
        duration: "2 Hours",
        overview: "Learn to catch waves like a pro on Maui's soft sandy beaches. Small group instruction with professional surf safety guides.",
        gallery: [
          "https://images.unsplash.com/photo-1502680390469-be75c86b636f?w=800&auto=format&fit=crop"
        ],
        status: "Published",
        activityDetails: {
          itinerary: [
            {
              id: 1,
              time: "09:00",
              title: "Beach Safety & Paddle Practice",
              description: "Learn pop-up techniques, wave timing, and safety signals on the beach sands.",
              whatsIncluded: ["Premium surfboard rental", "Rashguard shirt"]
            },
            {
              id: 2,
              time: "09:30",
              title: "Catching Your First Waves",
              description: "Head to waist-deep warm water. Surf instructors will push and guide you on waves.",
              whatsIncluded: ["In-water instructor coaching", "Reef booties"]
            },
            {
              id: 3,
              time: "10:45",
              title: "Refresher Drink & GoPro Videos",
              description: "Cool off with organic juices. Browse high-res photos and videos of your surf session.",
              whatsIncluded: ["Organic coconut juice", "Digital GoPro photos"]
            }
          ]
        }
      },
      {
        partnerId: zenRetreats._id,
        category: "activity",
        listingImage: "https://images.unsplash.com/photo-1485965120184-e220f721d03e?w=800&auto=format&fit=crop",
        country: "Italy",
        city: "Rome",
        rating: 4.7,
        price: 4000,
        offerPrice: 3500,
        duration: "3 Hours",
        overview: "Pedal down the ancient Appian Way, cruise past the Colosseum, and explore hidden squares of Rome on an electric bike.",
        gallery: [
          "https://images.unsplash.com/photo-1485965120184-e220f721d03e?w=800&auto=format&fit=crop"
        ],
        status: "Published",
        activityDetails: {
          itinerary: [
            {
              id: 1,
              time: "15:00",
              title: "E-Bike Fitting & Testing",
              description: "Choose your electric bicycle and helmet. Test-ride in the quiet courtyard.",
              whatsIncluded: ["Electric bike rental", "Safety helmet"]
            },
            {
              id: 2,
              time: "15:30",
              title: "Colosseum & Historic Squares",
              description: "Ride past Rome's legendary ruins, Trevi fountain, and hidden alleys.",
              whatsIncluded: ["Local guide narration", "Wireless audioguide receiver"]
            },
            {
              id: 3,
              time: "17:30",
              title: "Gelato Stop & Aperitivo",
              description: "Finish the tour with artisanal gelato or a classic Italian Aperol Spritz in Piazza Navona.",
              whatsIncluded: ["Gourmet gelato cup", "Aperitivo drink & snacks"]
            }
          ]
        }
      }
    ];

    console.log("Checking and seeding dummy listings...");
    let addedCount = 0;

    for (const listingData of dummyListings) {
      const newListing = await Listing.create(listingData);
      console.log(`Created ${newListing.category} listing in ${newListing.city}, ${newListing.country}`);

      // Update the partner listing count
      const partner = await Partner.findById(listingData.partnerId);
      if (partner) {
        partner.listings = (partner.listings || 0) + 1;
        await partner.save();
        console.log(`Updated listings count for Partner: ${partner.name} to ${partner.listings}`);
      }
      addedCount++;
    }

    console.log(`Seeding completed. Added ${addedCount} new listings.`);
  } catch (error) {
    console.error("Error seeding listings:", error);
  } finally {
    await mongoose.disconnect();
    console.log("Disconnected from database.");
  }
};

seedListings();
