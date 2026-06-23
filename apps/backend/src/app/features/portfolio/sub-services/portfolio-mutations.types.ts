import { BadRequestException } from '@nestjs/common';
import {
  UpdatePortfolioStockActionRequest,
  UpdatePortfolioStockQuantityRequest,
} from '@ef-workspace/shared-utility';

export type StockDeleteActionRequest = UpdatePortfolioStockActionRequest & {
  ticker?: string;
  dry_run?: boolean;
};

export type StockDeleteApiResponse = {
  ok: boolean;
  dry_run?: boolean;
  applied?: boolean;
  transaction?: string;
  schemas?: string[];
  targets?: Array<{
    stock_id: number;
    ticker: string;
    company_name?: string | null;
  }>;
  deleted?: Array<{ schema: string; table: string; rows: number }>;
  total_deleted_rows?: number;
  error?: string;
  details?: unknown;
};

/** Quantity/priority/avg_buy_price are stock-wide; new portfolio rows inherit from existing holdings. */
export type PortfolioStockWideDefaults = {
  quantity: number;
  priority: number;
  avgBuyPrice: number;
};

export type ExistingPortfolioStockRow = {
  portfolio_id: number;
  stock_id: number;
  avg_buy_price: number;
  currency_code: string;
};

export type IngestionRequestStockRow = {
  stockId: number | null;
  requestedTicker: string | null;
  ticker: string | null;
  canonicalTicker: string | null;
  companyName: string | null;
};

export type IngestionPendingStockRow = {
  stockId: null;
  requestedTicker: string;
  ticker: string | null;
  canonicalTicker: string | null;
  companyName: null;
};

export function validatePortfolioStockQuantityRequest(
  portfolioId: number,
  stockId: number,
  updateRequest: UpdatePortfolioStockQuantityRequest
): void {
  if (!portfolioId) throw new BadRequestException('Portfolio ID is required');
  if (!stockId) throw new BadRequestException('Stock ID is required');
  if (updateRequest.quantity === null || updateRequest.quantity === undefined) {
    throw new BadRequestException('Quantity is required');
  }
  if (updateRequest.quantity < 0) {
    throw new BadRequestException('Quantity cannot be negative');
  }
}
