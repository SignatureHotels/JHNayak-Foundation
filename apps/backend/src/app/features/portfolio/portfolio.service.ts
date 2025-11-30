import { BadRequestException, Injectable } from '@nestjs/common';
import Ajv from 'ajv';
import {
  PortfolioSectorWiseStocksAllocation,
  PortfolioStocksMarketNews,
} from '@ef-workspace/shared-utility';
import { SCHEMA_NAMES, VIEW_NAMES } from '../../common/database/constants';
import { QueryEngine } from '../../common/query-engine';
import { sql } from 'drizzle-orm';

@Injectable()
export class PortfolioService {
  private readonly ajv = new Ajv();
  constructor(private readonly queryEngine: QueryEngine) {}

  private checkPortfolioId(portfolioId: number) {
    if (!portfolioId) {
      throw new BadRequestException('Portfolio ID is required');
    }
  }

  async getPortfolioNews(
    portfolioId: number
  ): Promise<PortfolioStocksMarketNews[]> {
    this.checkPortfolioId(portfolioId);

    const portfolionews = await this.queryEngine
      .executeSql<PortfolioStocksMarketNews>`SELECT * FROM ${sql.raw(
      VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_PORTFOLIO_STOCKS_MARKET_NEWS
    )} WHERE portfolio_id = ${portfolioId}`;

    return portfolionews.rows;
  }

  async getSectorWisePortfolioStocksAllocation(
    portfolioId: number
  ): Promise<PortfolioSectorWiseStocksAllocation[]> {
    this.checkPortfolioId(portfolioId);

    const sectorWisePortfolioStocksAllocation = await this.queryEngine
      .executeSql<PortfolioSectorWiseStocksAllocation>`SELECT * FROM ${sql.raw(
      VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB]
        .VW_SECTORWISE_PORTFOLIO_STOCKS_ALLOCATION
    )} WHERE portfolio_id = ${portfolioId}`;

    return sectorWisePortfolioStocksAllocation.rows;
  }
}
