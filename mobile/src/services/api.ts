import axios from "axios";
import { DEFAULT_API_BASE_URL } from "../config";
import type { Account, IngestResult, MeshPacket, ServerKeyResponse, Transaction } from "../types";

let apiBaseUrl = DEFAULT_API_BASE_URL;

export function setApiBaseUrl(nextUrl: string) {
  apiBaseUrl = nextUrl.replace(/\/$/, "");
}

export function getApiBaseUrl() {
  return apiBaseUrl;
}

function client() {
  return axios.create({
    baseURL: apiBaseUrl,
    timeout: 8000
  });
}

export async function fetchServerKey(): Promise<ServerKeyResponse> {
  const { data } = await client().get<ServerKeyResponse>("/server-key");
  return data;
}

export async function fetchAccounts(): Promise<Account[]> {
  const { data } = await client().get<Account[]>("/accounts");
  return data;
}

export async function fetchTransactions(): Promise<Transaction[]> {
  const { data } = await client().get<Transaction[]>("/transactions");
  return data;
}

export async function ingestPacket(
  packet: MeshPacket,
  bridgeNodeId: string,
  hopCount: number
): Promise<IngestResult> {
  const { data } = await client().post<IngestResult>("/bridge/ingest", packet, {
    headers: {
      "X-Bridge-Node-Id": bridgeNodeId,
      "X-Hop-Count": String(hopCount)
    }
  });
  return data;
}
