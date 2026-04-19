interface FrankfurterRatesResponse {
  base: string;
  date: string;
  rates: Record<string, number>;
}

interface FrankfurterCurrenciesResponse {
  [code: string]: string;
}

export class FrankfurterClient {
  constructor(private readonly baseUrl: string) {}

  async getLatestRates(base: string): Promise<FrankfurterRatesResponse> {
    const url = `${this.baseUrl}/latest?from=${encodeURIComponent(base)}`;
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Frankfurter API error: ${res.status} ${res.statusText}`);
    }
    return (await res.json()) as FrankfurterRatesResponse;
  }

  async getCurrencies(): Promise<Array<{ code: string; name: string }>> {
    const url = `${this.baseUrl}/currencies`;
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Frankfurter API error: ${res.status} ${res.statusText}`);
    }
    const data = (await res.json()) as FrankfurterCurrenciesResponse;
    return Object.entries(data).map(([code, name]) => ({
      code,
      name,
    }));
  }

  async getHistoricalRates(
    base: string,
    target: string,
    from: string,
    to: string,
  ): Promise<Array<{ date: string; rate: number }>> {
    const url = `${this.baseUrl}/${encodeURIComponent(from)}..${encodeURIComponent(to)}?from=${encodeURIComponent(base)}&to=${encodeURIComponent(target)}`;
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Frankfurter API error: ${res.status} ${res.statusText}`);
    }
    const data = (await res.json()) as {
      base: string;
      start_date: string;
      end_date: string;
      rates: Record<string, Record<string, number>>;
    };
    return Object.entries(data.rates).map(([date, rates]) => ({
      date,
      rate: rates[target]!,
    }));
  }
}
