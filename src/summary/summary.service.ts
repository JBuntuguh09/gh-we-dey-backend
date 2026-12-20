import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { DataRetirement } from 'src/data-retirement/entities/data-retirement.entity';

@Injectable()
export class SummaryService {
  private readonly logger = new Logger(SummaryService.name);

  constructor(
    @InjectRepository(DataRetirement)
    private readonly retirementRepo: Repository<DataRetirement>,
  ) {}
}
