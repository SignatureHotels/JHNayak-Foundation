import { Body, Controller, Get, Put } from '@nestjs/common';
import { UpdateGetInvolvedContentDto } from './dto/update-get-involved-content.dto';
import { GetInvolvedService } from './get-involved.service';

@Controller('get-involved')
export class GetInvolvedController {
  constructor(private readonly getInvolvedService: GetInvolvedService) {}

  @Get('content')
  getContent() {
    return this.getInvolvedService.getContent();
  }

  @Put('content')
  updateContent(@Body() body: UpdateGetInvolvedContentDto) {
    return this.getInvolvedService.updateContent(body);
  }
}
