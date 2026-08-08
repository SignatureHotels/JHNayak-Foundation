import { Body, Controller, Get, Param, Post, Res } from '@nestjs/common';
import type { Response } from 'express';
import {
  SendNewsletterCampaignDto,
  SubscribeNewsletterDto,
} from './dto/newsletter.dto';
import { NewsletterService } from './newsletter.service';

@Controller('newsletter')
export class NewsletterController {
  constructor(private readonly newsletterService: NewsletterService) {}

  @Post('subscribe')
  subscribe(@Body() body: SubscribeNewsletterDto) {
    return this.newsletterService.subscribe(body.email);
  }

  @Get('unsubscribe/:token')
  async unsubscribe(@Param('token') token: string, @Res() res: Response) {
    const result = await this.newsletterService.unsubscribe(token);
    res
      .status(200)
      .type('html')
      .send(
        `<main style="font-family:Arial,sans-serif;max-width:640px;margin:64px auto;line-height:1.6;color:#1b4332"><h1>${result.title}</h1><p>${result.message}</p></main>`
      );
  }

  @Post('campaigns/send')
  sendCampaign(@Body() body: SendNewsletterCampaignDto) {
    return this.newsletterService.sendContentUpdate(body);
  }
}
