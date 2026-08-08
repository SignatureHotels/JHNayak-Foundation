import { Body, Controller, Get, Put } from '@nestjs/common';
import { UpdateImpactContentDto } from './dto/update-impact-content.dto';
import { ImpactService } from './impact.service';

@Controller('impact')
export class ImpactController {
  constructor(private readonly impactService: ImpactService) {}

  @Get('content')
  getContent() {
    return this.impactService.getContent();
  }

  @Put('content')
  updateContent(@Body() body: UpdateImpactContentDto) {
    return this.impactService.updateContent(body);
  }
}
