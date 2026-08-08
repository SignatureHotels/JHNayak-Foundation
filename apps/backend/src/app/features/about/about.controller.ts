import { Body, Controller, Get, Put } from '@nestjs/common';
import { AboutService } from './about.service';
import { UpdateAboutContentDto } from './dto/update-about-content.dto';

@Controller('about')
export class AboutController {
  constructor(private readonly aboutService: AboutService) {}

  @Get('content')
  getContent() {
    return this.aboutService.getContent();
  }

  @Put('content')
  updateContent(@Body() body: UpdateAboutContentDto) {
    return this.aboutService.updateContent(body);
  }
}
