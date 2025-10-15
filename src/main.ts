import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import helmet from 'helmet';
import * as express from 'express';
import { validationExceptionFactory } from './utils/validation-exception.factory';
import { join } from 'path';
import { AllExceptionsFilter } from './filters/all-exceptions.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.use(helmet());
  app.enableCors({
    origin: [
      'http://localhost:3000',
    ],
    credentials: true,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  app.useGlobalPipes(new ValidationPipe({
    exceptionFactory: validationExceptionFactory,
    whitelist: true,
    forbidNonWhitelisted: true,
    stopAtFirstError: true,
    transform: true,
  }));

  app.use(express.json({ limit: '500mb' }));
  app.use(express.urlencoded({ extended: true, limit: '500mb' }));

  app.useGlobalFilters(new AllExceptionsFilter());

  app.use(
    `/${process.env.STORAGE_PATH}`,
    express.static(join(__dirname, '..', `${process.env.STORAGE_PATH}`), {
      setHeaders: (res) => {
        res.set('Access-Control-Allow-Origin', '*');
      },
    }),
  );

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
