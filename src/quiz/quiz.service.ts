import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SubmitQuizDto } from './dto/submit-quiz.dto';

function fisherYatesShuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

@Injectable()
export class QuizService {
  constructor(private prisma: PrismaService) {}

  async getQuestions(categoryId: string, limit = 10) {
    const category = await this.prisma.category.findUnique({
      where: { id: categoryId },
    });
    if (!category) throw new NotFoundException('Category not found');

    const questions = await this.prisma.question.findMany({
      where: { categoryId },
      include: { options: true },
    });

    if (questions.length === 0) {
      throw new NotFoundException('No questions found for this category');
    }

    const shuffled = fisherYatesShuffle(questions).slice(0, limit);

    // Strip correctOption before returning
    return shuffled.map(({ correctOption: _co, ...q }) => ({
      ...q,
      options: fisherYatesShuffle(q.options),
    }));
  }

  async submitQuiz(userId: string, dto: SubmitQuizDto) {
    const category = await this.prisma.category.findUnique({
      where: { id: dto.categoryId },
    });
    if (!category) throw new NotFoundException('Category not found');

    const questionIds = dto.answers.map((a) => a.questionId);
    const questions = await this.prisma.question.findMany({
      where: { id: { in: questionIds }, categoryId: dto.categoryId },
    });

    if (questions.length !== dto.answers.length) {
      throw new BadRequestException('Some questions are invalid for this category');
    }

    const questionMap = new Map(questions.map((q) => [q.id, q]));

    let score = 0;
    const gradedAnswers = dto.answers.map((a) => {
      const q = questionMap.get(a.questionId)!;
      const isCorrect = q.correctOption === a.selectedLabel;
      if (isCorrect) score++;
      return {
        questionId: a.questionId,
        selectedLabel: a.selectedLabel,
        isCorrect,
        correctOption: q.correctOption,
      };
    });

    const attempt = await this.prisma.quizAttempt.create({
      data: {
        userId,
        categoryId: dto.categoryId,
        score,
        totalQuestions: dto.answers.length,
        answers: {
          create: gradedAnswers.map((a) => ({
            questionId: a.questionId,
            selectedLabel: a.selectedLabel,
            isCorrect: a.isCorrect,
          })),
        },
      },
      include: {
        category: { select: { name: true, slug: true } },
        answers: {
          include: {
            question: { include: { options: true } },
          },
        },
      },
    });

    return {
      ...attempt,
      answers: attempt.answers.map((a) => ({
        ...a,
        correctOption: questionMap.get(a.questionId)!.correctOption,
      })),
    };
  }
}
