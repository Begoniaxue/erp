import type { UserInfo } from '@shared/types';

declare global {
  namespace Express {
    interface Request {
      user?: UserInfo & { id: number; tokenId?: string };
    }
  }
}

export {};
