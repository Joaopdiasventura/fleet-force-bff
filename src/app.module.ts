import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule, TypeOrmModuleOptions } from '@nestjs/typeorm';
import { AppController } from './app.controller.js';
import { AppConfig } from './config/app.config.js';
import { DatabaseConfig } from './config/db.config.js';
import { CoreModule } from './core/core.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [AppConfig, DatabaseConfig],
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService): TypeOrmModuleOptions => ({
        type: 'mysql',
        host: configService.getOrThrow<string>('mysql.host'),
        port: configService.getOrThrow<number>('mysql.port'),
        username: configService.getOrThrow<string>('mysql.username'),
        password: configService.getOrThrow<string>('mysql.password'),
        database: configService.getOrThrow<string>('mysql.database'),
        autoLoadEntities: true,
        synchronize: false,
      }),
    }),
    CoreModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
