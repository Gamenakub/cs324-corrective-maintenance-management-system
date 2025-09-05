import { Test, TestingModule } from '@nestjs/testing';
import { RepairTaskService } from './repair-task.service';

describe('RepairTaskService', () => {
  let service: RepairTaskService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [RepairTaskService],
    }).compile();

    service = module.get<RepairTaskService>(RepairTaskService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
