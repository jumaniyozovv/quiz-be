import { Controller, Get, Post, Param, Body, UseGuards } from '@nestjs/common';
import { QuizService } from './quiz.service';
import { SubmitQuizDto } from './dto/submit-quiz.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { User } from '@prisma/client';

@Controller('quiz')
@UseGuards(JwtAuthGuard)
export class QuizController {
  constructor(private service: QuizService) {}

  @Get(':categoryId')
  getQuestions(@Param('categoryId') categoryId: string) {
    return this.service.getQuestions(categoryId);
  }

  @Post('submit')
  submit(@CurrentUser() user: User, @Body() dto: SubmitQuizDto) {
    return this.service.submitQuiz(user.id, dto);
  }
}
