export class BusinessException extends Error {
  code: number;

  constructor(message: string, code: number = 400) {
    super(message);
    this.name = 'BusinessException';
    this.code = code;
  }
}

export class UnauthorizedException extends BusinessException {
  constructor(message: string = '未认证或Token已过期') {
    super(message, 401);
    this.name = 'UnauthorizedException';
  }
}

export class ForbiddenException extends BusinessException {
  constructor(message: string = '无权限访问') {
    super(message, 403);
    this.name = 'ForbiddenException';
  }
}

export class NotFoundException extends BusinessException {
  constructor(message: string = '资源不存在') {
    super(message, 404);
    this.name = 'NotFoundException';
  }
}
