import { Module } from '@nestjs/common';
import { CodeCountersService } from './code-counters.service';
import { CodeCountersController } from './code-counters.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CodeCounter } from './entities/code-counter.entity';

@Module({
  imports: [TypeOrmModule.forFeature([CodeCounter])],
  controllers: [CodeCountersController],
  providers: [CodeCountersService],
  exports: [CodeCountersService],
})
export class CodeCountersModule {}
