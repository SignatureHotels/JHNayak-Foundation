import { Body, Controller, Post } from '@nestjs/common';
import { CreateVolunteerApplicationDto } from './dto/create-volunteer-application.dto';
import { VolunteersService } from './volunteers.service';

@Controller('volunteers')
export class VolunteersController {
  constructor(private readonly volunteersService: VolunteersService) {}

  @Post('applications')
  createApplication(@Body() body: CreateVolunteerApplicationDto) {
    return this.volunteersService.createApplication(body);
  }
}
