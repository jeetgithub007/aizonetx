
export enum PricingModel {
  FREE = 'Free',
  FREEMIUM = 'Freemium',
  PAID = 'Paid',
  TRIAL = 'Free Trial'
}

export enum ToolCategory {
  WRITING = 'AI Writing',
  COPYWRITING = 'Copywriting',
  IMAGE = 'Image Generation',
  GENERATIVE_ART = 'Generative Art',
  GRAPHIC_DESIGN = 'Graphic Design',
  VIDEO = 'Video AI',
  TEXT_TO_VIDEO = 'Text to Video AI',
  MARKETING = 'Marketing AI',
  ADVERTISING = 'Advertising',
  SOCIAL_MEDIA = 'Social Media',
  SEO = 'SEO AI',
  CODING = 'Coding AI',
  VOICE = 'Voice & Audio',
  AGENTS = 'Automation & Agents',
  BUSINESS = 'Business AI',
  BUSINESS_INTEL = 'Business Intelligence',
  WEBSITE_BUILDER = 'AI Website Builder',
  AI_DETECTION = 'AI Detection',
  HEALTH = 'Health Tech',
  PRODUCTIVITY = 'Productivity',
  RECRUITMENT = 'Recruitment',
  EDUCATION = 'Education'
}

export interface FAQItem {
  question: string;
  answer: string;
}

export interface AITool {
  id: string;
  name: string;
  slug: string;
  shortDescription: string;
  detailedDescription: string;
  category: ToolCategory;
  pricingModel: PricingModel;
  websiteUrl: string;
  affiliateUrl?: string;
  tags: string[];
  logo: string;
  featured: boolean;
  rating: number;
  views: number;
  launchDate: string;
  pros: string[];
  cons: string[];
  useCases: string[];
  // SEO Fields
  metaTitle?: string;
  metaDescription?: string;
  canonicalUrl?: string;
  faqs?: FAQItem[];
  author?: string;
  lastUpdated?: string;
}

export interface BlogCategory {
  id: string;
  name: string;
  slug: string;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  content: string; // HTML content
  category: string;
  featuredImage: string;
  author: string;
  createdAt: string;
  excerpt: string;
  metaTitle?: string;
  metaDescription?: string;
}

export interface SiteSettings {
  googleAnalyticsId: string;
  searchConsoleTag: string;
  bingVerification: string;
  metaVerification: string;
  yandexVerification: string;
  adsenseCode: string;
  headerHtml: string;
  footerHtml: string;
  showHomeAds: boolean;
  showPostAds: boolean;
  showCardAds: boolean;
}
