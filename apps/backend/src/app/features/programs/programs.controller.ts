import { Body, Controller, Get, Put } from '@nestjs/common';
import { ProgramsService } from './programs.service';
import { UpdateProgramsContentDto } from './dto/update-programs-content.dto';

@Controller('programs')
export class ProgramsController {
  constructor(private readonly programsService: ProgramsService) {}

  @Get('content')
  getContent() {
    return this.programsService.getContent();
  }

  @Put('content')
  updateContent(@Body() body: UpdateProgramsContentDto) {
    return this.programsService.updateContent(body);
  }
}
