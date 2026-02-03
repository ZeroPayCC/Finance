export interface FinancialRecord {
  date: string;
  [currency: string]: string | number; // Dynamic keys for currencies (USD, EUR, etc.)
}

export interface KPI {
  currency: string;
  currentRate: number;
  previousRate: number;
  change: number;
  percentChange: number;
}

export enum ViewState {
  LOGIN = 'LOGIN',
  EXECUTIVE_SUMMARY = 'EXECUTIVE_SUMMARY',
  ANALYTICS = 'ANALYTICS',
  TABLE = 'TABLE',
  AUTOMATION = 'AUTOMATION',
  ADVANCED_CHARTS = 'ADVANCED_CHARTS',
  SETTINGS = 'SETTINGS',
}

export interface AppConfig {
  webAppUrl: string;
}