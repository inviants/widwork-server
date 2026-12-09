export {};

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        role: "USER" | "VENDOR" | "ADMIN";
        sessionId: string;
      };
    }
  }
}