import { NestFactory } from '@nestjs/core';
import { Logger } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

import { AppModule } from './app.module';
import { BigintInterceptor } from './interceptors/bigint.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  if (process.env.LAUNCH_MODE === 'bot' || process.env.LAUNCH_MODE === 'cron') {
    await app.init();
    Logger.log(`${process.env.LAUNCH_MODE} running`);
    return;
  }
  app.enableCors({
    origin: 'https://127.0.0.1:3000',
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE', // specify the allowed HTTP methods
    credentials: true, // enable credentials (cookies, authorization headers)
  });
  app.setGlobalPrefix('/api');

  app.useGlobalInterceptors(new BigintInterceptor());

  const port = parseInt(process.env.APP_PORT ?? '3040');

  const config = new DocumentBuilder()
    .setTitle('SOSHub API')
    .setDescription('SOSHub API for miniapp and admin dashboard')
    .setVersion('1.0.0')
    .addServer(process.env.API_HOST, 'remote')
    .addServer('http://localhost:3040', 'local')
    .build();
  const document = SwaggerModule.createDocument(app, config, {
    operationIdFactory: (controllerKey: string, methodKey: string) =>
      `${controllerKey.replace(/Controller$/, '')}_${methodKey}`,
  });
  SwaggerModule.setup('api', app, document);

  await app.listen(port, () => Logger.log(`Server is running on port ${port}`));
}
bootstrap();
