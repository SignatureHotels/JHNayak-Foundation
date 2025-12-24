
export interface ValuationAssumptionsEarnings {
    eps_growth: number;
    terminal_pe: number;
    target_return: number;
}

export interface ValuationAssumptionsCashFlow {
    fcf_growth: number;
    fcf_yield: number;
    target_return: number;
}

export interface EarningsProjectionRequest {
    stock_id: number;
    ticker: string;
    assumptions: ValuationAssumptionsEarnings;
    years: number;
}

export interface CashFlowProjectionRequest {
    stock_id: number;
    ticker: string;
    assumptions: ValuationAssumptionsCashFlow;
    years: number;
}

export interface ValuationSummary {
    cagr_from_today: number | null;
    entry_price_for_target_return: number;
}

export interface ValuationMetadata {
    ticker: string;
    stock_id: number;
    currency_local: string;
    currency_output: string;
    fx_pair: string;
    fx_rate: number;
    market_cap?: number;
    price_source: string;
    current_price_local: number;
    current_price_usd: number;
    // Earnings specific
    eps_source?: string;
    eps_base_local?: number;
    eps_base_usd?: number;
    eps_positive?: boolean;
    pe_meaningful?: boolean;
    // CashFlow specific
    fcf_source?: string;
    fcf_per_share_local?: number;
    fcf_per_share_usd?: number;
}

export interface EarningsProjectionResponse {
    years: string[];
    eps_series: number[];
    price_series_usd: number[];
    summary: ValuationSummary;
    metadata: ValuationMetadata;
}

export interface CashFlowProjectionResponse {
    years: string[];
    fcf_per_share_series_usd: number[];
    price_series_usd: number[];
    summary: ValuationSummary;
    metadata: ValuationMetadata;
}
export interface ScenarioInputValues {
    rev_growth: number[];
    ni_growth: number[];
    pe_low: number[];
    pe_high: number[];
}

export interface ProjectionTableScenarios {
    bear_case: ScenarioInputValues;
    base_case: ScenarioInputValues;
    bull_case: ScenarioInputValues;
}

export interface ProjectionTableRequest {
    stock_id: number;
    ticker: string;
    scenarios: ProjectionTableScenarios;
}

export interface ScenarioProjection {
    revenue: number[];
    net_income: number[];
    margin: number[];
    shares: number[];
    eps: number[];
    pe_low: number[];
    pe_high: number[];
    price_low: number[];
    price_high: number[];
    cagr_low: (number | null)[];
    cagr_high: (number | null)[];
    warnings: string[];
}

export interface ProjectionTableResponse {
    years: number[];
    bear_case: ScenarioProjection;
    base_case: ScenarioProjection;
    bull_case: ScenarioProjection;
    meta?: {
        ticker: string;
        stock_id: number;
        currency_output: string;
        base_year: number;
        current_price_usd: number;
        shares_outstanding: number;
        market_cap?: number;
    };
    errors?: any[];
    warnings?: any[];
}
