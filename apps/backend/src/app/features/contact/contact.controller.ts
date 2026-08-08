import { Body, Controller, Get, Post, Put } from '@nestjs/common';
import { ContactService } from './contact.service';
import { CreateContactMessageDto } from './dto/create-contact-message.dto';
import { UpdateContactContentDto } from './dto/update-contact-content.dto';

@Controller('contact')
export class ContactController {
  constructor(private readonly contactService: ContactService) {}

  @Post('messages')
  createMessage(@Body() body: CreateContactMessageDto) {
    return this.contactService.createMessage(body);
  }

  @Get('content')
  getContent() {
    return this.contactService.getContent();
  }

  @Put('content')
  updateContent(@Body() body: UpdateContactContentDto) {
    return this.contactService.updateContent(body);
  }
}
