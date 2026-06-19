export interface City {
  id: string;
  name: string;
  province: string;
}

export interface CarModel {
  id: string;
  name: string;
  brand: string;
  series: string;
}

export type RiskPriority = 'high' | 'medium' | 'low';

export type RiskSource = 'wechat_group' | 'complaint_platform' | 'douyin_comment' | 'other';

export type RiskFollowStatus = 'pending' | 'contacted' | 'scripted' | 'ignored';

export interface RiskItem {
  id: string;
  title: string;
  source: RiskSource;
  sourceName: string;
  originalText: string;
  priority: RiskPriority;
  growthRate: number;
  mentionCount: number;
  publishTime: string;
  city: string;
  carModel: string;
  suggestedAction: string;
}

export interface RiskFollowRecord {
  riskId: string;
  status: RiskFollowStatus;
  statusName: string;
  updateTime: string;
  remark?: string;
}

export type ScriptCategory = 'safety_concern' | 'compensation' | 'parts_shortage' | 'appointment' | 'other';

export interface ScriptItem {
  id: string;
  question: string;
  answer: string;
  category: ScriptCategory;
  categoryName: string;
  keywords: string[];
  updateTime: string;
}

export type FeedbackType = 'high_frequency' | 'unresolved' | 'customer_sentiment';

export type CustomerSentiment = 'very_angry' | 'angry' | 'neutral' | 'satisfied' | 'very_satisfied';

export interface FeedbackItem {
  id: string;
  type: FeedbackType;
  typeName: string;
  title: string;
  description: string;
  sentiment?: CustomerSentiment;
  sentimentName?: string;
  customerCount?: number;
  submitTime: string;
  city: string;
  carModel: string;
  status: 'pending' | 'processing' | 'resolved';
  statusName: string;
}

export interface AppContextType {
  selectedCity: City | null;
  selectedModel: CarModel | null;
  setSelectedCity: (city: City) => void;
  setSelectedModel: (model: CarModel) => void;
  hasSelectedPreferences: boolean;
}
