import { Test, TestingModule } from '@nestjs/testing';
import { MaintenanceTechnicianController } from './maintenance-technician.controller';

describe('MaintenanceManagerController', () => {
  let controller: MaintenanceTechnicianController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [MaintenanceTechnicianController],
    }).compile();

    controller = module.get<MaintenanceTechnicianController>(MaintenanceTechnicianController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
