import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { API_URL } from "./constants";
import axios, { AxiosHeaders } from "axios";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const apiRequest = async <T>(url: string, options: RequestInit): Promise<T> => {
  const response = await axios.request<T>({
    url: `${API_URL}${url}`,
    method: options.method,
    data: options.body ? (typeof options.body === 'string' ? JSON.parse(options.body) : options.body) : undefined,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    },
  });
  if (response.status < 200 || response.status >= 300) {
    throw new Error(`HTTP error! status: ${response.status} ${response.statusText}`);
  }
  return response.data;
}