import { BadRequestException, Injectable } from '@nestjs/common';
import type {
  CreateVolunteerApplicationRequest,
  VolunteerApplicationResponse,
} from '@jhnayak-workspace/shared-utility';
import { QueryEngine } from '../../common/query-engine';

type VolunteerInsertRow = {
  id: number;
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

@Injectable()
export class VolunteersService {
  constructor(private readonly queryEngine: QueryEngine) {}

  async createApplication(
    payload: CreateVolunteerApplicationRequest
  ): Promise<VolunteerApplicationResponse> {
    const application = this.normalizeApplication(payload);
    const interestsJson = JSON.stringify(application.interests);
    const skillsJson = JSON.stringify(application.skills);

    const result = await this.queryEngine.executeSql`
      INSERT INTO public.volunteer_applications (
        full_name,
        email,
        phone,
        date_of_birth,
        current_city,
        interests,
        skills,
        motivation
      )
      VALUES (
        ${application.fullName},
        ${application.email},
        ${application.phone},
        ${application.dateOfBirth}::date,
        ${application.currentCity},
        ${interestsJson}::jsonb,
        ${skillsJson}::jsonb,
        ${application.motivation}
      )
      RETURNING id
    `;

    const row = result.rows[0] as VolunteerInsertRow;

    return {
      id: row.id,
      status: 'submitted',
      message:
        'Volunteer application received. Our team will review it and respond within 3-5 business days.',
    };
  }

  private normalizeApplication(
    payload: CreateVolunteerApplicationRequest
  ): CreateVolunteerApplicationRequest {
    const fullName = payload.fullName?.trim();
    const email = payload.email?.trim().toLowerCase();
    const phone = payload.phone?.trim();
    const dateOfBirth = payload.dateOfBirth?.trim();
    const currentCity = payload.currentCity?.trim();
    const interests = Array.isArray(payload.interests)
      ? payload.interests.map((item) => item.trim()).filter(Boolean)
      : [];
    const skills = Array.isArray(payload.skills)
      ? payload.skills.map((item) => item.trim()).filter(Boolean)
      : [];
    const motivation = payload.motivation?.trim();

    if (!fullName) {
      throw new BadRequestException('Full name is required.');
    }

    if (!EMAIL_REGEX.test(email)) {
      throw new BadRequestException('Enter a valid email address.');
    }

    if (!phone || phone.length < 7) {
      throw new BadRequestException('Enter a valid phone number.');
    }

    if (!dateOfBirth || Number.isNaN(Date.parse(dateOfBirth))) {
      throw new BadRequestException('Enter a valid date of birth.');
    }

    if (!currentCity) {
      throw new BadRequestException('Current city is required.');
    }

    if (interests.length === 0) {
      throw new BadRequestException('Select at least one area of interest.');
    }

    if (skills.length === 0) {
      throw new BadRequestException('Select at least one skill.');
    }

    if (!motivation || motivation.length < 10) {
      throw new BadRequestException(
        'Tell us a little more about your motivation.'
      );
    }

    return {
      fullName,
      email,
      phone,
      dateOfBirth,
      currentCity,
      interests,
      skills,
      motivation,
    };
  }
}
