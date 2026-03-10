import { Article, Category, NewsSource } from "./types";
import { extractTags, getAgeRating, generateId, truncate } from "./utils";
import { TOP_SOURCES } from "./constants";

const NEWS_API_KEY = process.env.NEXT_PUBLIC_NEWS_API_KEY || "";
const NEWSAPI_BASE = "https://newsapi.org/v2";

const CATEGORY_QUERY_MAP: Record<Category, string> = {
  top: "top headlines",
  technology: "technology OR AI OR software",
  business: "business OR finance OR economy OR markets",
  world: "world news OR international",
  science: "science OR research OR discovery",
  health: "health OR medicine OR wellness",
  entertainment: "entertainment OR movies OR music OR celebrity",
  sports: "sports OR football OR cricket OR NBA",
  politics: "politics OR government OR election OR policy",
  environment: "climate OR environment OR sustainability",
  social: "social media OR culture OR society",
};

const NEWSAPI_CATEGORY_MAP: Record<Category, string> = {
  top: "general",
  technology: "technology",
  business: "business",
  world: "general",
  science: "science",
  health: "health",
  entertainment: "entertainment",
  sports: "sports",
  politics: "general",
  environment: "science",
  social: "general",
};

function sourceFromDomain(url: string): NewsSource {
  try {
    const hostname = new URL(url).hostname.replace("www.", "");
    const found = TOP_SOURCES.find(s => s.url.includes(hostname));
    if (found) return found;
    return {
      id: hostname,
      name: hostname.split(".")[0].charAt(0).toUpperCase() + hostname.split(".")[0].slice(1),
      url: `https://${hostname}`,
      country: "global",
      tier: 2,
    };
  } catch {
    return { id: "unknown", name: "Unknown", url: "#", country: "global", tier: 3 };
  }
}

function mapNewsApiArticle(item: NewsApiArticle, category: Category): Article {
  const tags = extractTags(item.title || "", item.description || "", category);
  return {
    id: generateId(),
    title: item.title || "Untitled",
    description: truncate(item.description || "", 200),
    content: item.content || item.description || "",
    url: item.url,
    imageUrl: item.urlToImage || undefined,
    author: item.author || undefined,
    publishedAt: item.publishedAt,
    category,
    source: {
      id: item.source?.id || item.source?.name?.toLowerCase().replace(/\s+/g, "-") || "unknown",
      name: item.source?.name || "Unknown",
      url: item.url ? new URL(item.url).origin : "#",
      country: "global",
      tier: 1,
    },
    tags,
    trending: false,
    viewCount: Math.floor(Math.random() * 10000),
    ageRating: getAgeRating(category, tags),
    sentiment: "neutral",
  };
}

interface NewsApiArticle {
  source: { id: string | null; name: string };
  author: string | null;
  title: string;
  description: string | null;
  url: string;
  urlToImage: string | null;
  publishedAt: string;
  content: string | null;
}

interface NewsApiResponse {
  status: string;
  totalResults: number;
  articles: NewsApiArticle[];
}

async function fetchFromNewsAPI(
  endpoint: string,
  params: Record<string, string>
): Promise<NewsApiArticle[]> {
  if (!NEWS_API_KEY) return [];
  try {
    const url = new URL(`${NEWSAPI_BASE}/${endpoint}`);
    Object.entries({ ...params, apiKey: NEWS_API_KEY }).forEach(([k, v]) => {
      url.searchParams.set(k, v);
    });
    const res = await fetch(url.toString(), { next: { revalidate: 300 } });
    if (!res.ok) return [];
    const data: NewsApiResponse = await res.json();
    if (data.status !== "ok") return [];
    return data.articles.filter(a => a.title && a.title !== "[Removed]" && a.url);
  } catch {
    return [];
  }
}

export async function fetchTopHeadlines(
  category: Category = "top",
  page: number = 1
): Promise<Article[]> {
  const apiCategory = NEWSAPI_CATEGORY_MAP[category];
  const items = await fetchFromNewsAPI("top-headlines", {
    category: apiCategory,
    language: "en",
    pageSize: "20",
    page: String(page),
  });
  return items.map(item => mapNewsApiArticle(item, category));
}

export async function fetchEverything(
  category: Category,
  page: number = 1
): Promise<Article[]> {
  const query = CATEGORY_QUERY_MAP[category];
  const items = await fetchFromNewsAPI("everything", {
    q: query,
    language: "en",
    sortBy: "publishedAt",
    pageSize: "20",
    page: String(page),
  });
  return items.map(item => mapNewsApiArticle(item, category));
}

export async function fetchTrending(): Promise<Article[]> {
  const items = await fetchFromNewsAPI("top-headlines", {
    language: "en",
    pageSize: "10",
    country: "us",
  });
  return items.map(item => {
    const article = mapNewsApiArticle(item, "top");
    article.trending = true;
    article.viewCount = Math.floor(Math.random() * 50000) + 10000;
    return article;
  });
}

export async function searchArticles(query: string): Promise<Article[]> {
  const items = await fetchFromNewsAPI("everything", {
    q: query,
    language: "en",
    sortBy: "relevancy",
    pageSize: "20",
  });
  return items.map(item => {
    const category: Category = "top";
    return mapNewsApiArticle(item, category);
  });
}

export function getMockArticles(category: Category, count: number = 12): Article[] {
  const sources = TOP_SOURCES.slice(0, 6);
  const now = new Date();

  const mockData: Record<string, { titles: string[]; descriptions: string[] }> = {
    top: {
      titles: [
        "Global Leaders Gather for Emergency Climate Summit",
        "Tech Giants Announce Major AI Collaboration",
        "Markets Rally as Inflation Shows Signs of Easing",
        "SpaceX Successfully Launches Next-Gen Starship",
        "WHO Declares New Health Initiative for Developing Nations",
        "Apple Unveils Revolutionary New Product Line",
        "Record-Breaking Heatwave Sweeps Across Europe",
        "Historic Peace Deal Signed in Middle East",
        "Scientists Discover Potential Cure for Common Disease",
        "Olympic Committee Announces 2032 Host City",
        "Major Bank Collapse Sends Shockwaves Through Markets",
        "Breakthrough Battery Technology Could Transform EVs",
      ],
      descriptions: [
        "World leaders convene in Geneva to address accelerating climate change with binding commitments.",
        "Leading technology companies join forces to develop responsible AI standards and safety protocols.",
        "Stock markets surge globally as latest economic data suggests inflationary pressures are receding.",
        "The next generation heavy-lift rocket completes its maiden voyage successfully.",
        "A comprehensive new initiative aims to improve healthcare access across 50 developing nations.",
        "The technology company announces its most significant product refresh in years.",
        "Temperature records shattered across a dozen European countries in unprecedented heatwave.",
        "After decades of conflict, two nations sign a landmark peace agreement.",
        "A new treatment approach shows remarkable results in clinical trials.",
        "The International Olympic Committee selects the venue for the next summer games.",
        "Regulators scramble as a major financial institution faces liquidity crisis.",
        "New solid-state battery achieves record energy density, extending EV range significantly.",
      ],
    },
    technology: {
      titles: [
        "OpenAI Releases Most Powerful Model Yet",
        "Apple Intelligence Transforms iPhone Experience",
        "Google DeepMind Achieves AGI Milestone",
        "Microsoft Azure Outage Affects Millions Worldwide",
        "Meta Unveils New AR Glasses with All-Day Battery",
        "Nvidia GPU Shortages Continue Amid AI Boom",
        "Cybersecurity Breach Exposes Billions of Records",
        "Quantum Computer Solves Previously Impossible Problem",
        "Tesla's Full Self-Driving Finally Goes Fully Autonomous",
        "New Programming Language Promises 10x Performance",
        "Chip Manufacturers Race to 1nm Process Node",
        "EU Passes Landmark AI Regulation Act",
      ],
      descriptions: [
        "The latest language model demonstrates unprecedented reasoning and creative capabilities.",
        "iOS update brings AI-powered features that redefine how users interact with their devices.",
        "Researchers announce a breakthrough that moves artificial general intelligence closer to reality.",
        "A widespread cloud service disruption impacts businesses and individuals across the globe.",
        "The new consumer AR device features a lightweight design and impressive battery life.",
        "The ongoing shortage of AI accelerator chips continues to constrain development.",
        "Security researchers uncover one of the largest data breaches in history.",
        "A quantum computing system solves a complex optimization problem in minutes.",
        "The electric vehicle maker's autonomous driving system achieves full Level 5 capability.",
        "A new systems programming language offers major performance improvements over existing options.",
        "Leading semiconductor manufacturers push fabrication technology to new limits.",
        "The European Union adopts comprehensive rules for artificial intelligence development and deployment.",
      ],
    },
    business: {
      titles: [
        "Federal Reserve Signals Rate Cut in Q2",
        "Amazon Reports Record Holiday Quarter Earnings",
        "Oil Prices Surge on Middle East Tensions",
        "Global Supply Chains Show Signs of Recovery",
        "JPMorgan Acquires Regional Bank Portfolio",
        "Bitcoin Hits New All-Time High",
        "Unemployment Drops to 50-Year Low",
        "Chinese Economy Shows Surprising Resilience",
        "Tesla Reports First Quarterly Loss in Years",
        "IPO Market Heats Up as Unicorns Go Public",
        "Retail Giants Slash Prices in Fierce Competition",
        "Gold Prices Reach Historic High Amid Uncertainty",
      ],
      descriptions: [
        "Central bank officials hint at upcoming interest rate reductions as inflation cools.",
        "The e-commerce giant posts record-breaking revenue driven by strong consumer spending.",
        "Crude oil prices spike following escalating tensions in key oil-producing regions.",
        "Global logistics networks begin to normalize after years of disruption.",
        "The banking giant completes a major acquisition strengthening its retail banking position.",
        "The leading cryptocurrency reaches a new peak driven by institutional adoption.",
        "The latest jobs report shows the economy continues to add positions at a strong pace.",
        "Despite headwinds, China's economy outperforms expectations in the latest quarter.",
        "Rising costs and softening demand push the EV maker into the red for the first time.",
        "Several high-profile startups file for IPOs as public market conditions improve.",
        "Major retailers engage in aggressive price competition to win cost-conscious shoppers.",
        "Precious metal prices soar as investors seek safe haven assets.",
      ],
    },
    science: {
      titles: [
        "James Webb Telescope Reveals Oldest Galaxy Ever",
        "CRISPR Gene Therapy Cures Hereditary Blindness",
        "Scientists Detect Possible Biosignatures on Mars",
        "New Element Added to Periodic Table",
        "Fusion Reactor Achieves Net Energy Gain Again",
        "Brain-Computer Interface Helps Paralyzed Patient Walk",
        "Dinosaur Species Discovered in Argentina",
        "Ocean Temperatures Hit Record High Levels",
        "Physicists Detect Gravitational Waves from New Source",
        "Lab-Grown Meat Receives FDA Approval",
        "Antarctic Ice Sheet Melting Faster Than Predicted",
        "Longevity Researchers Reverse Aging in Mice",
      ],
      descriptions: [
        "The space telescope images a galaxy that formed just 300 million years after the Big Bang.",
        "A clinical trial demonstrates CRISPR technology can restore vision in patients with inherited conditions.",
        "Spectroscopic analysis of Martian atmosphere reveals chemical compounds associated with life.",
        "Element 120 officially joins the periodic table following international scientific consensus.",
        "A fusion energy experiment produces more energy than it consumes for the sustained period.",
        "A revolutionary neural interface allows a paralyzed patient to regain motor function.",
        "Paleontologists unearth remains of a previously unknown titanosaur sauropod.",
        "Global ocean surface temperatures reach unprecedented levels, alarming climate scientists.",
        "A new detection of gravitational waves points to a previously unknown astronomical source.",
        "Regulators approve the first commercially available lab-grown meat product.",
        "New satellite data reveals Antarctic ice is losing mass at an accelerating rate.",
        "Scientists successfully reverse biological aging markers in mouse subjects.",
      ],
    },
    health: {
      titles: [
        "New Cancer Vaccine Shows 90% Efficacy in Trial",
        "Mental Health Crisis Declared in Multiple Nations",
        "Ozempic Reveals Additional Benefits Beyond Weight Loss",
        "WHO Updates Global Health Emergency Framework",
        "Exercise Found More Effective Than Medication for Depression",
        "Antibiotic Resistance Now Kills More Than HIV",
        "New Alzheimer's Drug Slows Disease Progression",
        "Sleep Research Reveals Critical 8-Hour Threshold",
        "Universal Flu Vaccine Enters Phase 3 Trials",
        "Ultra-Processed Food Study Links to Early Death",
        "Gene Therapy Reverses Type 1 Diabetes in Patients",
        "AI Outperforms Doctors in Cancer Detection Accuracy",
      ],
      descriptions: [
        "A personalized mRNA cancer vaccine demonstrates remarkable efficacy across multiple tumor types.",
        "Multiple countries declare public health emergencies as mental health conditions reach epidemic levels.",
        "Research reveals the diabetes medication provides significant cardiovascular and kidney benefits.",
        "The World Health Organization overhauls its protocols for responding to global health threats.",
        "A comprehensive meta-analysis finds physical activity rivals antidepressants for treating depression.",
        "Drug-resistant bacterial infections now surpass HIV and malaria as a leading cause of death.",
        "A new antibody treatment significantly slows cognitive decline in early Alzheimer's patients.",
        "Researchers identify the minimum sleep duration required for optimal brain health and longevity.",
        "A broad-spectrum influenza vaccine begins its final stage of human clinical trials.",
        "A landmark study of 400,000 people links heavy ultra-processed food consumption to premature death.",
        "A pioneering gene therapy trial puts Type 1 diabetes into remission without insulin.",
        "An AI diagnostic system matches or exceeds specialist radiologists in detecting tumors.",
      ],
    },
    entertainment: {
      titles: [
        "Oscar Nominations Surprise with Indie Domination",
        "Streaming Wars Intensify as Netflix Loses Subscribers",
        "Taylor Swift Breaks Every Streaming Record Again",
        "Marvel Announces Phase 6 Complete Lineup",
        "Cannes Film Festival Selects Diverse Competition Lineup",
        "Video Game Sales Hit All-Time Industry Record",
        "Grammy Awards Dominated by New Generation Artists",
        "Hollywood Strike Reshapes Film Production Landscape",
        "Disney Pivots Strategy After Theme Park Struggles",
        "New Podcast Format Revolutionizes Audio Content",
        "K-Pop Group Breaks US Music Chart Records",
        "Legendary Director Returns with Highly Anticipated Film",
      ],
      descriptions: [
        "Independent productions dominate this year's Academy Award nominations, surprising major studios.",
        "The streaming giant reports its first significant subscriber loss as competition intensifies.",
        "The pop star's latest album shatters records across every major music streaming platform.",
        "The superhero studio reveals an ambitious slate of upcoming films and television series.",
        "The prestigious French film festival selects an unusually diverse selection of international films.",
        "The gaming industry reports its highest-ever annual revenue driven by mobile and console titles.",
        "This year's Recording Academy awards showcase a new generation of dominant musical artists.",
        "The landmark industry work stoppage fundamentally changes how films and TV shows are produced.",
        "The entertainment giant announces a strategic shift following disappointing theme park attendance.",
        "A new serialized storytelling format transforms how audiences consume audio content.",
        "A South Korean musical group makes history on the Billboard Hot 100.",
        "A celebrated filmmaker's first movie in a decade generates massive critical anticipation.",
      ],
    },
    sports: {
      titles: [
        "World Cup 2026 Preparations Enter Final Stage",
        "NBA Playoffs See Stunning Upset in First Round",
        "Serena Williams' Legacy Redefined in New Documentary",
        "Formula 1 Announces New Teams for 2027 Season",
        "Tour de France Winner Tests Positive for Banned Substance",
        "Cricket World Cup Final Draws Record TV Audience",
        "Olympic Committee Adds New Sports for 2028 Games",
        "LeBron James Announces Retirement Plans",
        "Transfer Window Sees Record $2 Billion in Deals",
        "Chess World Championship Ends in Dramatic Tiebreak",
        "Simone Biles Returns to Competition with New Routine",
        "Premier League Champions Crowned After Historic Season",
      ],
      descriptions: [
        "Host nations ramp up infrastructure and security preparations for the summer tournament.",
        "A lower-seeded team pulls off a remarkable upset against the top-ranked conference champions.",
        "A new film explores the enduring impact of the tennis legend on sports and culture.",
        "The premier motorsport series announces expansion with two new constructor teams.",
        "The cycling champion faces a doping inquiry following the conclusion of the prestigious race.",
        "The international cricket final breaks viewership records across all broadcasting platforms.",
        "Several new athletic disciplines will debut at the Los Angeles summer games.",
        "The NBA all-time scoring leader hints at the upcoming end of his playing career.",
        "Football clubs break spending records as top players command unprecedented transfer fees.",
        "The classical game's world title is decided in a thrilling rapid chess playoff.",
        "The decorated gymnast unveils a new signature move upon returning to international competition.",
        "The English top-flight title is decided on the final matchday in dramatic fashion.",
      ],
    },
    politics: {
      titles: [
        "G7 Leaders Agree on New China Trade Policy",
        "US Senate Passes Major Infrastructure Bill",
        "European Parliament Elections Shift Political Balance",
        "UN Security Council Debates New Peacekeeping Mission",
        "Populist Movements Reshape European Governments",
        "New Immigration Policy Sparks National Debate",
        "Supreme Court Rules on Landmark Privacy Case",
        "NATO Expansion Continues as New Member Joins",
        "World Leaders Sign Global Tax Agreement",
        "Protests Erupt Over New Austerity Measures",
        "Election Integrity Debates Intensify Worldwide",
        "Diplomatic Talks Resume Over Regional Conflict",
      ],
      descriptions: [
        "The leading industrial nations reach consensus on a coordinated approach to trade with Beijing.",
        "Bipartisan legislation allocates trillions for roads, bridges, and broadband infrastructure.",
        "Voters across EU member states deliver a fragmented result reshaping the political landscape.",
        "The world body debates authorizing a new intervention mission in an unstable region.",
        "Right-wing political movements continue to gain ground across multiple European democracies.",
        "New proposed rules for immigration enforcement spark intense nationwide political debate.",
        "The court issues a landmark ruling with major implications for digital privacy rights.",
        "Another European nation formally accedes to the transatlantic military alliance.",
        "Countries representing the global economy sign an unprecedented minimum corporate tax agreement.",
        "Citizens take to the streets in multiple countries against government austerity programs.",
        "Disputes over voting systems and election security intensify across democratic nations.",
        "Negotiators restart talks after a months-long breakdown in a major regional conflict.",
      ],
    },
    environment: {
      titles: [
        "Amazon Deforestation Hits 10-Year Low",
        "Solar Power Overtakes Coal in Global Capacity",
        "Great Barrier Reef Faces Worst Bleaching Event",
        "New Carbon Capture Technology Breaks Records",
        "Plastic Pollution Crisis Reaches Ocean Floor",
        "Arctic Sea Ice at Record Low Extent",
        "Rewilding Project Brings Species Back from Brink",
        "EU Green Deal Faces Political Headwinds",
        "Electric Vehicles Now 30% of New Car Sales",
        "Rare Earth Mining Threatens Pristine Ecosystems",
        "Wildfire Season Breaks All-Time Records Globally",
        "Vertical Farming Startup Scales to 50 Cities",
      ],
      descriptions: [
        "Brazilian government policies and enforcement lead to a decade-low in Amazon forest clearing.",
        "Solar photovoltaic capacity surpasses coal for the first time in history according to new data.",
        "Warming oceans trigger an unprecedented mass bleaching event across the world heritage reef.",
        "A new direct air capture facility achieves cost and efficiency breakthroughs.",
        "Researchers find plastic debris and pollution has now reached the deepest ocean trenches.",
        "Satellite measurements confirm Arctic sea ice has reached its lowest recorded minimum extent.",
        "A major conservation project successfully reintroduces apex predators to their native habitat.",
        "The ambitious European environmental program faces opposition from agricultural and industrial sectors.",
        "Electric vehicle adoption reaches a major milestone as one in three new cars sold is electric.",
        "Environmental groups raise alarms about the ecological cost of mining critical battery minerals.",
        "This year's wildfire season burns more area globally than any previously recorded season.",
        "An agricultural technology company expands its indoor vertical farming operation across major cities.",
      ],
    },
    social: {
      titles: [
        "TikTok Ban Triggers Free Speech Debate",
        "Gen Z Redefines Work-Life Balance Expectations",
        "Social Media Linked to Teen Mental Health Crisis",
        "Remote Work Becomes Permanent for Millions",
        "Cost of Living Crisis Drives New Protest Movements",
        "Dating App Culture Reshaping Modern Relationships",
        "Online Misinformation Reaches New Scale",
        "Community Schools Movement Gains Momentum",
        "Housing Affordability Crisis Deepens in Cities",
        "New Study Reveals Screen Time Health Effects",
        "Cultural Festivals Draw Record Attendance Globally",
        "Social Isolation Epidemic Named Public Health Priority",
      ],
      descriptions: [
        "The potential ban on the popular video platform reignites debates about digital free expression.",
        "Younger workers increasingly prioritize flexibility, purpose, and mental health over traditional career paths.",
        "A comprehensive new study draws stronger links between social media use and teen depression.",
        "Companies and employees settle into new arrangements as remote work becomes a standard practice.",
        "Rising prices for housing, food, and energy fuel a new wave of social protests.",
        "Researchers examine how dating applications are transforming courtship and long-term relationship formation.",
        "Fact-checkers struggle to keep pace as false and misleading content spreads at unprecedented scale.",
        "A movement to integrate community resources into public schools gains traction across districts.",
        "Housing costs in major metropolitan areas reach new highs, pushing residents to outer suburbs.",
        "Researchers publish comprehensive findings on the physiological and psychological effects of screen use.",
        "Music, food, and cultural events see record-breaking attendance after years of pandemic disruption.",
        "Health authorities officially classify loneliness and social isolation as a major public health emergency.",
      ],
    },
  };

  const categoryData = mockData[category] || mockData.top;
  const articles: Article[] = [];

  for (let i = 0; i < Math.min(count, categoryData.titles.length); i++) {
    const sourceIndex = i % sources.length;
    const source = sources[sourceIndex];
    const hoursAgo = i * 1.5;
    const publishedAt = new Date(now.getTime() - hoursAgo * 60 * 60 * 1000).toISOString();
    const tags = extractTags(categoryData.titles[i], categoryData.descriptions[i], category);

    const imageSeeds = [
      "https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800&q=80",
      "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&q=80",
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80",
      "https://images.unsplash.com/photo-1568702846914-96b305d2aaeb?w=800&q=80",
      "https://images.unsplash.com/photo-1488229297570-58520851e868?w=800&q=80",
      "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&q=80",
      "https://images.unsplash.com/photo-1495020689067-958852a7765e?w=800&q=80",
      "https://images.unsplash.com/photo-1503428593586-e225b39bddfe?w=800&q=80",
      "https://images.unsplash.com/photo-1455390582262-044cdead277a?w=800&q=80",
      "https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800&q=80",
      "https://images.unsplash.com/photo-1511174511562-5f7f18b874f8?w=800&q=80",
      "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&q=80",
    ];

    articles.push({
      id: `${category}-${i}`,
      title: categoryData.titles[i],
      description: categoryData.descriptions[i],
      content: `${categoryData.descriptions[i]} This story continues to develop as more information becomes available from reporters on the ground and official sources. Stay tuned for updates as this story unfolds.`,
      url: `${source.url}/article/${category}-${i}`,
      imageUrl: imageSeeds[i % imageSeeds.length],
      author: ["Sarah Johnson", "Michael Chen", "Emma Davis", "James Wilson", "Aisha Patel", "Carlos Rodriguez"][i % 6],
      publishedAt,
      category,
      source,
      tags,
      trending: i < 3,
      viewCount: Math.floor(Math.random() * 50000) + 1000,
      ageRating: getAgeRating(category, tags),
      sentiment: ["positive", "neutral", "negative"][i % 3] as "positive" | "neutral" | "negative",
    });
  }

  return articles;
}

export async function getArticlesForCategory(
  category: Category,
  page: number = 1
): Promise<Article[]> {
  // No API key — return mock data immediately, no network call
  if (!NEWS_API_KEY) {
    return getMockArticles(category, 12);
  }
  try {
    let articles: Article[] = [];
    if (category === "top") {
      articles = await fetchTopHeadlines(category, page);
    } else {
      articles = await fetchTopHeadlines(category, page);
      if (articles.length < 5) {
        articles = await fetchEverything(category, page);
      }
    }
    return articles.length > 0 ? articles : getMockArticles(category, 12);
  } catch {
    return getMockArticles(category, 12);
  }
}
