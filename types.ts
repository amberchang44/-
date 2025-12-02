export type Category = 'insurance' | 'medical' | 'direct_selling' | 'real_estate' | 'comprehensive';

export interface CategoryInfo {
  id: Category;
  name: string;
}

export interface RegulatoryUpdate {
  issuingBody: string;
  effectiveDate: string;
  title: string;
  summary: string;
  sourceUrl: string;
}

export interface PenaltyRecord {
  issuingBody: string; // 處分機關
  date: string; // 處分日期
  subject: string; // 受處分對象
  amount: string; // 罰鍰金額
  reason: string; // 違規事由
  sourceUrl: string;
}

export interface FetchResult {
  updates: RegulatoryUpdate[];
  penalties: PenaltyRecord[];
}

export enum InputType {
  TEXT = 'TEXT',
  IMAGE = 'IMAGE'
}

export interface ReviewResult {
  score: number;
  summary: string;
  basicInfo: Record<string, string | undefined>;
  missingFields: string[];
  logicErrors: string[];
  complianceRisks: string[];
  marketingSuggestions: string[];
}