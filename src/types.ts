/**
 * Общие типы данных для VK Mini App
 */

export interface Branch {
  id: number;
  name: string;
  region: string;
  address: string;
  phone: string | null;
  email: string | null;
  hrContact: string | null;
  description: string;
  specializations: string[];
  needsVerification: boolean;
  population: number | null;
  climate: string | null;
  transport: string | null;
  transportCost: string | null;
  dormitory: string | null;
  dormitoryCost: string | null;
  canteen: string | null;
  salaryWithoutQualification: string | null;
  salaryWithQualification: string | null;
  coordinates: string | null;
}

export interface Document {
  id: number;
  title: string;
  items: string[];
  forms: { name: string; url: string | null }[];
}

export interface FaqItem {
  id: number;
  question: string;
  answer: string;
  keywords: string[];
}

export interface Requirement {
  id: number;
  category: string;
  text: string;
}

export interface PracticeFormData {
  fullName: string;
  course: string;
  direction: string;
  startDate: string;
  endDate: string;
  branchId: number;
}
