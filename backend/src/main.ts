// Must be the very first import: guarantees .env is loaded into
// process.env before app.module.ts (and its MongooseModule.forRoot call)
// is evaluated, regardless of how @nestjs/config's own load ordering works.
import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Strip unknown fields and coerce payloads to our DTO types on every
  // request so the auto-calculated fields (balances, totals) can never be
  // spoofed by the client.
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    })
  );

  const corsOrigin = process.env.CORS_ORIGIN || 'http://localhost:5173';
  app.enableCors({
    origin: corsOrigin.split(',').map((origin) => origin.trim()),
    credentials: true,
  });

  app.setGlobalPrefix('api');

  const port = process.env.PORT ? Number(process.env.PORT) : 4000;
  await app.listen(port);
  // eslint-disable-next-line no-console
  console.log(`Cabana billing API listening on http://localhost:${port}/api`);
}
bootstrap();
