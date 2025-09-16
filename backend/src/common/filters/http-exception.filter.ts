import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
} from "@nestjs/common";
import { Response } from "express";

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const status = exception.getStatus();
    const exceptionResponse = exception.getResponse();

    let responseBody = {
      code: 20000,
      message: "Operação falhada",
    };

    // Se a resposta da exceção for um objeto e contiver "code" e "message"
    if (
      typeof exceptionResponse === "object" &&
      "code" in exceptionResponse &&
      "message" in exceptionResponse
    ) {
      responseBody = exceptionResponse as any;
    }
    // Se a resposta da exceção for apenas uma string de mensagem
    else if (typeof exceptionResponse === "string") {
      responseBody.message = exceptionResponse;
    }
    // Se a resposta da exceção for um objeto mas não contiver "code" e "message"
    else if (
      typeof exceptionResponse === "object" &&
      "message" in exceptionResponse
    ) {
      responseBody.message = (exceptionResponse as any).message;
    }

    response.status(status).json(responseBody);
  }
}
