import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { SwaggerModule, DocumentBuilder } from "@nestjs/swagger";
import { ValidationPipe } from "@nestjs/common";
import { json, urlencoded } from "express";
import { TransformInterceptor } from "./common/interceptors/transform.interceptor";
import { BusinessExceptionFilter } from "./common/filters/business-exception.filter";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Increase payload size limit for JSON and URL-encoded bodies
  app.use(json({ limit: "10mb" }));
  app.use(urlencoded({ extended: true, limit: "10mb" }));

  app.setGlobalPrefix("api");

  const config = new DocumentBuilder()
    .setTitle("API do Portal de Gestão")
    .setDescription("Documentação da API para o sistema de gestão")
    .setVersion("1.0")
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup("api", app, document);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  app.useGlobalInterceptors(new TransformInterceptor());

  app.useGlobalFilters(new BusinessExceptionFilter());

  await app.listen(3000);
}
bootstrap();
