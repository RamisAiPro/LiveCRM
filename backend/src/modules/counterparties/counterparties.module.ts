import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CounterpartyEntity } from './counterparty.entity';
import { CounterpartyAddressEntity } from './counterparty-address.entity';
import { CounterpartyContactEntity } from './counterparty-contact.entity';
import { CounterpartiesController } from './counterparties.controller';
import { CounterpartiesService } from './counterparties.service';

@Module({
  imports: [TypeOrmModule.forFeature([CounterpartyEntity, CounterpartyAddressEntity, CounterpartyContactEntity])],
  controllers: [CounterpartiesController],
  providers: [CounterpartiesService],
  exports: [CounterpartiesService],
})
export class CounterpartiesModule {}
