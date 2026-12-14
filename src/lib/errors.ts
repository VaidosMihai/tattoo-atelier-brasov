import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly details?: unknown;

  constructor(
    message: string,
    statusCode = 400,
    code = "BAD_REQUEST",
    details?: unknown
  ) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export function jsonOk<T>(data: T, status = 200) {
  return NextResponse.json(data, { status });
}

export function jsonError(error: unknown) {
  if (error instanceof AppError) {
    return NextResponse.json(
      {
        error: error.message,
        code: error.code,
        ...(error.details !== undefined ? { details: error.details } : {}),
      },
      { status: error.statusCode }
    );
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2025") {
      return NextResponse.json(
        { error: "Înregistrarea nu a fost găsită.", code: "NOT_FOUND" },
        { status: 404 }
      );
    }
    if (error.code === "P2002") {
      return NextResponse.json(
        { error: "Există deja o înregistrare cu aceste date.", code: "CONFLICT" },
        { status: 409 }
      );
    }
    if (error.code === "P2003") {
      return NextResponse.json(
        { error: "Referință invalidă către o categorie sau entitate.", code: "BAD_REFERENCE" },
        { status: 400 }
      );
    }
  }

  console.error("Unhandled API error:", error);
  return NextResponse.json(
    {
      error: "A apărut o eroare internă. Te rugăm să încerci din nou.",
      code: "INTERNAL_SERVER_ERROR",
    },
    { status: 500 }
  );
}
