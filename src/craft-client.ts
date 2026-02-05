/**
 * Craft.io API client
 * Handles authentication and API requests to craft.io
 */

export interface CraftClientConfig {
  apiKey: string;
  workspaceId: string;
  accountId?: string;
  portalId?: string;
  baseUrl?: string;
}

export class CraftClient {
  private apiKey: string;
  private workspaceId: string;
  private accountId?: string;
  private portalId?: string;
  private baseUrl: string;

  constructor(config: CraftClientConfig) {
    this.apiKey = config.apiKey;
    this.workspaceId = config.workspaceId;
    this.accountId = config.accountId;
    this.portalId = config.portalId;
    this.baseUrl = config.baseUrl ?? "https://api.craft.io";
  }

  /**
   * Make an authenticated request to the craft.io API
   */
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;

    const response = await fetch(url, {
      ...options,
      headers: {
        "Accept": "application/json",
        "Content-Type": "application/json",
        "x-api-key": this.apiKey,
        ...options.headers,
      },
    });

    if (!response.ok) {
      const body = await response.text();
      throw new Error(
        `Craft API error: ${response.status} ${response.statusText} - ${body}`
      );
    }

    return response.json() as Promise<T>;
  }

  /**
   * Get workspace details
   */
  async getWorkspace(): Promise<unknown> {
    return this.request(`/workspaces/${this.workspaceId}`);
  }

  /**
   * Get items from workspace
   */
  async getItems(params?: { fields?: string; limit?: number }): Promise<unknown> {
    const searchParams = new URLSearchParams();
    if (params?.fields) searchParams.set("fields", params.fields);
    if (params?.limit) searchParams.set("limit", params.limit.toString());

    const query = searchParams.toString();
    const endpoint = `/workspaces/${this.workspaceId}/items${query ? `?${query}` : ""}`;
    return this.request(endpoint);
  }

  /**
   * Get a specific item by ID
   */
  async getItem(itemId: string): Promise<unknown> {
    return this.request(`/workspaces/${this.workspaceId}/items/${itemId}`);
  }

  /**
   * Test API connectivity by fetching workspace
   */
  async ping(): Promise<boolean> {
    try {
      await this.getWorkspace();
      return true;
    } catch {
      return false;
    }
  }
}
