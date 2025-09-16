import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpStatus,
} from "@nestjs/common";
import { Response } from "express";
import { BusinessException } from "../exceptions/business.exception";

@Catch(BusinessException)
export class BusinessExceptionFilter implements ExceptionFilter {
  catch(exception: BusinessException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    // Exceções de negócio retornam o código de estado 200
    response.status(HttpStatus.OK).json({
      code: exception.getCode(),
      message: exception.getMessage(),
      result: null,
    });
  }
}
