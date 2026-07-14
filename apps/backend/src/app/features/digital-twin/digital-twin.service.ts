import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { sql } from 'drizzle-orm';
import {
  TwinCompanyRelationshipGroup,
  TwinCompanySuggestedQuestion,
  TwinGraphEdge,
  TwinGraphNode,
  TwinLatestRun,
  TwinTruthSearchResult,
} from '@ef-workspace/shared-utility';
import { SCHEMA_NAMES, VIEW_NAMES } from '../../common/database/constants';
import { DigitalTwinQueryEngine } from '../../common/digital-twin-query-engine';

type TwinViewKey =
  keyof (typeof VIEW_NAMES)[typeof SCHEMA_NAMES.RESEARCH_ANALYST_POC];

@Injectable()
export class DigitalTwinService {
  private readonly chatbotUrl: string;

  constructor(
    private readonly digitalTwinQueryEngine: DigitalTwinQueryEngine,
    private readonly httpService: HttpService,
    private readonly configService: ConfigService
  ) {
    this.chatbotUrl =
      this.configService.get<string>('EVIDENCE_LYBRARY_CHATBOT_URL')?.trim() ||
      '';
  }

  async getLatestRun(ticker: string): Promise<TwinLatestRun | null> {
    const { normalizedTicker, baseTicker } = this.normalizeTicker(ticker);
    const viewName = this.getTwinViewName('VW_TWIN_LATEST_RUNS');

    const result = await this.digitalTwinQueryEngine.executeSql<TwinLatestRun>`
      SELECT
        ingestion_run_id,
        snapshot_name,
        ticker,
        company_name,
        data_cutoff,
        completed_at,
        properties
      FROM ${sql.raw(viewName)}
      WHERE UPPER(TRIM(ticker)) = ${normalizedTicker}
         OR UPPER(TRIM(ticker)) = ${baseTicker}
      ORDER BY completed_at DESC NULLS LAST
      LIMIT 1
    `;

    return result.rows[0] ?? null;
  }

  async getGraphNodes(
    ticker: string,
    nodeType?: string,
    limit = 500
  ): Promise<TwinGraphNode[]> {
    const { normalizedTicker, baseTicker } = this.normalizeTicker(ticker);
    const normalizedLimit = Math.min(Math.max(Number(limit) || 500, 1), 2000);
    const normalizedNodeType = nodeType?.trim() || '';
    const viewName = this.getTwinViewName('VW_COMPANY_GRAPH_NODES_UI');

    const conditions = [
      sql`(UPPER(TRIM(ticker)) = ${normalizedTicker} OR UPPER(TRIM(ticker)) = ${baseTicker})`,
    ];

    if (normalizedNodeType) {
      conditions.push(
        sql`UPPER(TRIM(node_type)) = ${normalizedNodeType.toUpperCase()}`
      );
    }

    const whereClause = sql.join(conditions, sql` AND `);

    const result = await this.digitalTwinQueryEngine.executeSql<TwinGraphNode>`
      SELECT
        ticker,
        node_id,
        node_type,
        entity_ticker,
        exchange,
        country_code,
        node_label,
        role_label_en,
        explanation_en,
        significance_en,
        generation_method,
        template_version,
        quality_status,
        review_status,
        generated_at,
        properties
      FROM ${sql.raw(viewName)}
      WHERE ${whereClause}
      ORDER BY node_label ASC NULLS LAST, node_id ASC
      LIMIT ${normalizedLimit}
    `;

    return result.rows;
  }

  async getRelationshipGroups(
    ticker: string,
    options?: {
      availableOnly?: boolean;
    }
  ): Promise<TwinCompanyRelationshipGroup[]> {
    const { normalizedTicker, baseTicker } = this.normalizeTicker(ticker);
    const availableOnly = options?.availableOnly !== false;
    const viewName = this.getTwinViewName('VW_COMPANY_RELATIONSHIP_GROUPS');

    const conditions = [
      sql`(UPPER(TRIM(ticker)) = ${normalizedTicker} OR UPPER(TRIM(ticker)) = ${baseTicker})`,
    ];

    if (availableOnly) {
      conditions.push(sql`is_available IS TRUE`);
    }

    const whereClause = sql.join(conditions, sql` AND `);

    const result =
      await this.digitalTwinQueryEngine.executeSql<TwinCompanyRelationshipGroup>`
      SELECT
        ticker,
        group_key,
        group_label,
        sort_order,
        is_default,
        include_all_relationships,
        relationship_types,
        edge_count,
        node_count,
        category_keys,
        category_boxes,
        node_category_map,
        visible_edge_ids,
        visible_node_ids,
        is_available,
        configuration_version
      FROM ${sql.raw(viewName)}
      WHERE ${whereClause}
      ORDER BY sort_order ASC NULLS LAST, group_key ASC
    `;

    return result.rows;
  }

  async getSuggestedQuestions(
    ticker: string,
    options?: {
      language?: string;
      limit?: number;
    }
  ): Promise<TwinCompanySuggestedQuestion[]> {
    const { normalizedTicker, baseTicker } = this.normalizeTicker(ticker);
    const language = (options?.language?.trim() || 'en').toLowerCase();
    const normalizedLimit = Math.min(
      Math.max(Number(options?.limit) || 100, 1),
      500
    );
    const viewName = this.getTwinViewName('VW_COMPANY_SUGGESTED_QUESTIONS');

    const result =
      await this.digitalTwinQueryEngine.executeSql<TwinCompanySuggestedQuestion>`
      SELECT
        ticker,
        question_id,
        category_key,
        category_label,
        category_sort_order,
        question_text,
        chatbot_query,
        retrieval_route,
        question_sort_order,
        answerability_status,
        verification_basis,
        supporting_predicates,
        language_code,
        snapshot_name,
        data_cutoff,
        configuration_version,
        category_question_count,
        chatbot_click_payload
      FROM ${sql.raw(viewName)}
      WHERE (UPPER(TRIM(ticker)) = ${normalizedTicker}
         OR UPPER(TRIM(ticker)) = ${baseTicker})
        AND (
          ${language} = 'all'
          OR LOWER(TRIM(COALESCE(language_code, 'en'))) = ${language}
        )
      ORDER BY
        category_sort_order ASC NULLS LAST,
        question_sort_order ASC NULLS LAST,
        question_id ASC
      LIMIT ${normalizedLimit}
    `;

    return result.rows;
  }

  async getGraphEdges(
    ticker: string,
    options?: {
      edgeType?: string;
      relationshipStage?: string;
      currentOnly?: boolean;
      limit?: number;
    }
  ): Promise<TwinGraphEdge[]> {
    const { normalizedTicker, baseTicker } = this.normalizeTicker(ticker);
    const normalizedLimit = Math.min(
      Math.max(Number(options?.limit) || 1000, 1),
      5000
    );
    const normalizedEdgeType = options?.edgeType?.trim() || '';
    const normalizedStage = options?.relationshipStage?.trim() || '';
    const currentOnly = options?.currentOnly !== false;
    const viewName = this.getTwinViewName('VW_COMPANY_GRAPH_EDGES_UI');

    const conditions = [
      sql`(UPPER(TRIM(ticker)) = ${normalizedTicker} OR UPPER(TRIM(ticker)) = ${baseTicker})`,
    ];

    if (currentOnly) {
      conditions.push(sql`is_current IS TRUE`);
    }

    if (normalizedEdgeType && normalizedEdgeType.toLowerCase() !== 'all') {
      conditions.push(
        sql`UPPER(TRIM(edge_type)) = ${normalizedEdgeType.toUpperCase()}`
      );
    }

    if (normalizedStage && normalizedStage.toLowerCase() !== 'all') {
      conditions.push(
        sql`UPPER(TRIM(relationship_stage)) = ${normalizedStage.toUpperCase()}`
      );
    }

    const whereClause = sql.join(conditions, sql` AND `);

    const result = await this.digitalTwinQueryEngine.executeSql<TwinGraphEdge>`
      SELECT
        ticker,
        edge_id,
        source_node_id,
        target_node_id,
        edge_type,
        relationship_stage,
        edge_label,
        role_label_en,
        valid_from,
        valid_to,
        is_current,
        published_at,
        available_at,
        confidence_score,
        explanation_en,
        significance_en,
        generation_method,
        template_version,
        scope_entity_id,
        evidence_text,
        document_title,
        source_url,
        source_key,
        source_name,
        source_family,
        authoritative
      FROM ${sql.raw(viewName)}
      WHERE ${whereClause}
      ORDER BY confidence_score DESC NULLS LAST, published_at DESC NULLS LAST
      LIMIT ${normalizedLimit}
    `;

    return result.rows;
  }

  async searchCompanyTruth(
    ticker: string,
    query: string,
    options?: {
      language?: string;
      asOfDate?: string;
      limit?: number;
    }
  ): Promise<TwinTruthSearchResult[]> {
    const normalizedQuery = query.trim();
    if (!normalizedQuery) {
      throw new BadRequestException('query is required');
    }

    const latestRun = await this.getLatestRun(ticker);
    const { normalizedTicker, baseTicker } = this.normalizeTicker(ticker);
    const resolvedTicker =
      latestRun?.ticker?.trim().toUpperCase() ||
      normalizedTicker ||
      baseTicker;
    const language = (options?.language?.trim() || 'en').toLowerCase();
    const normalizedLimit = Math.min(
      Math.max(Number(options?.limit) || 20, 1),
      100
    );
    const asOfDate =
      options?.asOfDate?.trim() || latestRun?.data_cutoff?.trim() || null;

    const lexicalFunctionName = this.getTwinViewName('SEARCH_COMPANY_TRUTH_V2');

    const result =
      await this.digitalTwinQueryEngine.executeSql<TwinTruthSearchResult>`
      SELECT *
      FROM ${sql.raw(lexicalFunctionName)}(
        ${resolvedTicker},
        ${normalizedQuery},
        ${language},
        ${asOfDate},
        ${normalizedLimit}
      )
    `;

    return result.rows;
  }

  private getChatbotHeaders() {
    return {
      'Content-Type': 'application/json',
      'ngrok-skip-browser-warning': '1',
    };
  }

  async askCoPilot(body: {
    ticker: string;
    question: string;
    session_id?: string | null;
    new_session?: boolean;
  }): Promise<unknown> {
    if (!this.chatbotUrl) {
      throw new InternalServerErrorException('Chatbot URL is not configured.');
    }

    let resolvedTicker = body.ticker;
    try {
      const { normalizedTicker, baseTicker } = this.normalizeTicker(body.ticker);
      let latestRun = await this.getLatestRun(baseTicker);
      if (!latestRun && baseTicker !== normalizedTicker) {
        latestRun = await this.getLatestRun(normalizedTicker);
      }

      if (latestRun?.ticker) {
        resolvedTicker = latestRun.ticker.trim().toUpperCase();
      } else {
        resolvedTicker = baseTicker;
      }
    } catch {
      try {
        const { baseTicker } = this.normalizeTicker(body.ticker);
        resolvedTicker = baseTicker;
      } catch {
        // Final fallback to raw input
      }
    }

    const payload = {
      ...body,
      ticker: resolvedTicker,
    };

    const response = await firstValueFrom(
      this.httpService.post(`${this.chatbotUrl}/ask`, payload, {
        headers: this.getChatbotHeaders(),
      }),
    );
    return response.data;
  }

  async getChatSessions(limit = 50, offset = 0): Promise<unknown> {
    if (!this.chatbotUrl) {
      throw new InternalServerErrorException('Chatbot URL is not configured.');
    }
    const response = await firstValueFrom(
      this.httpService.get(`${this.chatbotUrl}/sessions`, {
        params: { limit, offset },
        headers: this.getChatbotHeaders(),
      }),
    );
    return response.data;
  }

  async getChatSession(id: string): Promise<unknown> {
    if (!this.chatbotUrl) {
      throw new InternalServerErrorException('Chatbot URL is not configured.');
    }
    const response = await firstValueFrom(
      this.httpService.get(`${this.chatbotUrl}/sessions/${id}`, {
        headers: this.getChatbotHeaders(),
      }),
    );
    return response.data;
  }

  async createChatSession(body: { default_ticker: string; title?: string }): Promise<unknown> {
    if (!this.chatbotUrl) {
      throw new InternalServerErrorException('Chatbot URL is not configured.');
    }

    let resolvedTicker = body.default_ticker;
    try {
      const { normalizedTicker, baseTicker } = this.normalizeTicker(body.default_ticker);
      let latestRun = await this.getLatestRun(baseTicker);
      if (!latestRun && baseTicker !== normalizedTicker) {
        latestRun = await this.getLatestRun(normalizedTicker);
      }

      if (latestRun?.ticker) {
        resolvedTicker = latestRun.ticker.trim().toUpperCase();
      } else {
        resolvedTicker = baseTicker;
      }
    } catch {
      try {
        const { baseTicker } = this.normalizeTicker(body.default_ticker);
        resolvedTicker = baseTicker;
      } catch {
        // Final fallback to raw input
      }
    }

    const payload = {
      ...body,
      default_ticker: resolvedTicker,
    };

    const response = await firstValueFrom(
      this.httpService.post(`${this.chatbotUrl}/sessions`, payload, {
        headers: this.getChatbotHeaders(),
      }),
    );
    return response.data;
  }

  async updateChatSession(id: string, body: { title?: string; status?: string }): Promise<unknown> {
    if (!this.chatbotUrl) {
      throw new InternalServerErrorException('Chatbot URL is not configured.');
    }
    const response = await firstValueFrom(
      this.httpService.patch(`${this.chatbotUrl}/sessions/${id}`, body, {
        headers: this.getChatbotHeaders(),
      }),
    );
    return response.data;
  }

  async deleteChatSession(id: string): Promise<unknown> {
    if (!this.chatbotUrl) {
      throw new InternalServerErrorException('Chatbot URL is not configured.');
    }
    const response = await firstValueFrom(
      this.httpService.delete(`${this.chatbotUrl}/sessions/${id}`, {
        headers: this.getChatbotHeaders(),
      }),
    );
    return response.data;
  }

  async getCapabilities(): Promise<unknown> {
    if (!this.chatbotUrl) {
      throw new InternalServerErrorException('Chatbot URL is not configured.');
    }
    const response = await firstValueFrom(
      this.httpService.get(`${this.chatbotUrl}/capabilities`, {
        headers: this.getChatbotHeaders(),
      }),
    );
    return response.data;
  }

  async getHealth(): Promise<unknown> {
    if (!this.chatbotUrl) {
      throw new InternalServerErrorException('Chatbot URL is not configured.');
    }
    const response = await firstValueFrom(
      this.httpService.get(`${this.chatbotUrl}/health`, {
        headers: this.getChatbotHeaders(),
      }),
    );
    return response.data;
  }

  private getTwinViewName(key: TwinViewKey): string {
    const viewName = VIEW_NAMES[SCHEMA_NAMES.RESEARCH_ANALYST_POC][key];

    if (!viewName) {
      throw new InternalServerErrorException(
        `Digital twin view is not configured: ${key}`
      );
    }

    return viewName;
  }

  private normalizeTicker(ticker: string): {
    normalizedTicker: string;
    baseTicker: string;
  } {
    const normalizedTicker = ticker.trim().toUpperCase();

    if (!normalizedTicker) {
      throw new BadRequestException('ticker is required');
    }

    return {
      normalizedTicker,
      baseTicker: normalizedTicker.split('.')[0] || normalizedTicker,
    };
  }
}
