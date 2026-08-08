import { Body, Controller, Get, Put } from '@nestjs/common';
import { UpdateHomeContentDto } from './dto/update-home-content.dto';
import { HomeService } from './home.service';

@Controller('home')
export class HomeController {
  constructor(private readonly homeService: HomeService) {}

  @Get('content')
  getContent() {
    return this.homeService.getContent();
  }

  @Put('content')
  updateContent(@Body() body: UpdateHomeContentDto) {
    return this.homeService.updateContent(body);
  }
}
