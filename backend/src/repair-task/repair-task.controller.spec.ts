import { Test, TestingModule } from '@nestjs/testing';
import { RepairTaskController } from './repair-task.controller';

describe('RepairTaskController', () => {
  let controller: RepairTaskController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [RepairTaskController],
    }).compile();

    controller = module.get<RepairTaskController>(RepairTaskController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
