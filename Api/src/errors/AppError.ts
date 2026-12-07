import { startupSnapshot } from "node:v8";
import { object, unknown } from "zod";

export class AppError extends Error {
    public readonly statusCode: number;
    public readonly code: string;
    public readonly details?: unknown;

    constructor (
        messaje: string,
        statusCode = 500,
        code = "INTERNAL_SERVER_ERROR",
        details?: unknown
    ) {
        super(messaje);
        this.name="AppError";
        this.statusCode = statusCode;
        this.code = code;
        this.details = details;

        Object.setPrototypeOf(this, new.target.prototype);

    }
}