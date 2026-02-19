import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

const ATTEMPT_INCLUDE = {
  category: { select: { name: true, slug: true } },
  user: { select: { id: true, name: true, email: true, avatar: true } },
} as const;

@Injectable()
export class ResultsService {
  constructor(private prisma: PrismaService) {}

  async getUserResults(userId: string) {
    return this.prisma.quizAttempt.findMany({
      where: { userId },
      include: ATTEMPT_INCLUDE,
      orderBy: { completedAt: 'desc' },
    });
  }

  async getAllResults() {
    return this.prisma.quizAttempt.findMany({
      include: ATTEMPT_INCLUDE,
      orderBy: { completedAt: 'desc' },
    });
  }
}
