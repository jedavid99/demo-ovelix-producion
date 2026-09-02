import { Module } from '@nestjs/common';
import { TallerRepairsService } from './taller-repairs.service';
import { TallerRepairsController } from './taller-repairs.controller';

@Module({
  controllers: [TallerRepairsController],
  providers: [TallerRepairsService],
  exports: [TallerRepairsService],
})
export class TallerRepairsModule {}
