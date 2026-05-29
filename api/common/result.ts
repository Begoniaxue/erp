import type { ApiResponse } from '@shared/types';

export class Result<T = any> {
  code: number;
  message: string;
  data: T;
  timestamp: number;

  constructor(code: number, message: string, data?: T) {
    this.code = code;
    this.message = message;
    this.data = (data ?? null) as T;
    this.timestamp = Date.now();
  }

  static success<T>(data?: T, message: string = '操作成功'): ApiResponse<T> {
    return new Result<T>(200, message, data);
  }

  static error<T>(message: string = '操作失败', code: number = 500): ApiResponse<T> {
    return new Result<T>(code, message, null as T);
  }
}

export const success = Result.success;
export const error = Result.error;
