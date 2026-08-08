import { Body, Controller, Get, Put } from '@nestjs/common';
import { UpdateStoriesContentDto } from './dto/update-stories-content.dto';
import { StoriesService } from './stories.service';

@Controller('stories')
export class StoriesController {
  constructor(private readonly storiesService: StoriesService) {}

  @Get('content')
  getContent() {
    return this.storiesService.getContent();
  }

  @Put('content')
  updateContent(@Body() body: UpdateStoriesContentDto) {
    return this.storiesService.updateContent(body);
  }
}
