// types.ts

export interface ReportSubItem {
  id: string;
  label: string;
}

export interface ReportCategory {
  id: string;
  label: string;
  iconInitials: string;
  iconColor: string;
  isActive?: boolean;
  isExpanded?: boolean;
  subItems?: ReportSubItem[];
}

export interface CompanyInfo {
  name: string;
  stockPrice: string;
}

export interface ReportsData {
  company: CompanyInfo;
  categories: ReportCategory[];
}

