import { Test, TestingModule } from '@nestjs/testing';
import { MaintenanceTechnicianService } from './maintenance-technician.service';

describe('MaintenanceManagerService', () => {
  let service: MaintenanceTechnicianService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [MaintenanceTechnicianService],
    }).compile();

    service = module.get<MaintenanceTechnicianService>(MaintenanceTechnicianService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
