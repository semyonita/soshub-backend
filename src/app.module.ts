import * as dotenv from 'dotenv';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserModule } from './user/user.module';
import { dataSourceFactory } from './database';

dotenv.config();

@Module({
  imports: [
    TypeOrmModule.forRootAsync({ useFactory: dataSourceFactory }),
    UserModule,
  ],
})
export class AppModule {}
