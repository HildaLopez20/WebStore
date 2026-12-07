
import { logger } from "../lib/logger.js";

interface UserAuditInput {
  userId: number;
  action: string;
  targetUserId?: number;
  requestId?: string;
}

export const userAuditService = {

  async record(input: UserAuditInput) {
    logger.info(
      {
        userId: input.userId,
        action: input.action,
        targetUserId: input.targetUserId ?? null,
        requestId: input.requestId ?? null,
        timestamp: new Date().toISOString(),
      },
      "Evento de auditoría de usuario"
    );
  },

  async recordLogin(userId: number) {
    return this.record({
      userId,
      action: "LOGIN",
    });
  },

  async recordRegister(userId: number) {
    return this.record({
      userId,
      action: "REGISTER",
    });
  },

  async recordPasswordChange(userId: number) {
    return this.record({
      userId,
      action: "PASSWORD_CHANGE",
    });
  },

  async recordProfileUpdate(userId: number) {
    return this.record({
      userId,
      action: "PROFILE_UPDATE",
    });
  },

  async recordStatusChange(
    userId: number,
    targetUserId: number
  ) {
    return this.record({
      userId,
      targetUserId,
      action: "STATUS_CHANGE",
    });
  },
};
