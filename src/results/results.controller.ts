import { Controller, Get, UseGuards } from '@nestjs/common';
import { ResultsService } from './results.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Role } from '@prisma/client';
import type { User } from '@prisma/client';

@Controller('results')
@UseGuards(JwtAuthGuard)
export class ResultsController {
  constructor(private service: ResultsService) {}

  @Get('me')
  getMyResults(@CurrentUser() user: User) {
    return this.service.getUserResults(user.id);
  }

  @Get()
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  getAllResults() {
    return this.service.getAllResults();
  }
}
