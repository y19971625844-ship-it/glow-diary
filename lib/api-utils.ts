// 统一API响应工具

import { NextResponse } from "next/server";

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export function ok<T>(data: T, message?: string) {
  return NextResponse.json({ success: true, data, message } satisfies ApiResponse<T>);
}

export function fail(error: string, status = 400) {
  return NextResponse.json({ success: false, error } satisfies ApiResponse, { status });
}

export function serverError(error: string) {
  return NextResponse.json({ success: false, error } satisfies ApiResponse, { status: 500 });
}
