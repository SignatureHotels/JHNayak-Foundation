import { Controller, Get, Query, Request } from '@nestjs/common';
import type {
  EarningsCalendarQuery,
  EarningsCalendarResponse,
} from '@ef-workspace/shared-utility';
import { EarningsService } from './earnings.service';

@Controller('earnings')
export class EarningsController {
  constructor(private readonly earningsService: EarningsService) {}

  @Get('calendar')
  async getEarningsCalendar(
    @Request() req: any,
    @Query() query: EarningsCalendarQuery
  ): Promise<EarningsCalendarResponse> {
    return this.earningsService.getEarningsCalendar(
      query,
      req.user?.sub,
      req.user?.role
    );
  }
}
