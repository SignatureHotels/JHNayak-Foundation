import { FromSchema } from 'json-schema-to-ts';

/**
 * Aligned with research_analyst_poc.vw_twin_latest_runs
 */
export const TwinLatestRunSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    ingestion_run_id: { type: ['integer', 'null'] },
    snapshot_name: { type: ['string', 'null'] },
    ticker: { type: ['string', 'null'] },
    company_name: { type: ['string', 'null'] },
    data_cutoff: { type: ['string', 'null'] },
    completed_at: { type: ['string', 'null'] },
    properties: {},
  },
} as const;

export type TwinLatestRun = FromSchema<typeof TwinLatestRunSchema>;

/**
 * Aligned with research_analyst_poc.vw_company_graph_nodes_ui
 */
export const TwinGraphNodeSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    ticker: { type: ['string', 'null'] },
    node_id: { type: ['string', 'null'] },
    node_type: { type: ['string', 'null'] },
    entity_ticker: { type: ['string', 'null'] },
    exchange: { type: ['string', 'null'] },
    country_code: { type: ['string', 'null'] },
    node_label: { type: ['string', 'null'] },
    role_label_en: { type: ['string', 'null'] },
    explanation_en: { type: ['string', 'null'] },
    significance_en: { type: ['string', 'null'] },
    generation_method: { type: ['string', 'null'] },
    template_version: { type: ['string', 'null'] },
    quality_status: { type: ['string', 'null'] },
    review_status: { type: ['string', 'null'] },
    generated_at: { type: ['string', 'null'] },
    properties: {},
  },
} as const;

export type TwinGraphNode = FromSchema<typeof TwinGraphNodeSchema>;

/**
 * Aligned with research_analyst_poc.vw_company_graph_edges_ui
 */
export const TwinGraphEdgeSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    ticker: { type: ['string', 'null'] },
    edge_id: { type: ['string', 'null'] },
    source_node_id: { type: ['string', 'null'] },
    target_node_id: { type: ['string', 'null'] },
    edge_type: { type: ['string', 'null'] },
    relationship_stage: { type: ['string', 'null'] },
    edge_label: { type: ['string', 'null'] },
    role_label_en: { type: ['string', 'null'] },
    valid_from: { type: ['string', 'null'] },
    valid_to: { type: ['string', 'null'] },
    is_current: { type: ['boolean', 'null'] },
    published_at: { type: ['string', 'null'] },
    available_at: { type: ['string', 'null'] },
    confidence_score: { type: ['number', 'null'] },
    explanation_en: { type: ['string', 'null'] },
    significance_en: { type: ['string', 'null'] },
    generation_method: { type: ['string', 'null'] },
    template_version: { type: ['string', 'null'] },
    scope_entity_id: { type: ['string', 'null'] },
    evidence_text: { type: ['string', 'null'] },
    document_title: { type: ['string', 'null'] },
    source_url: { type: ['string', 'null'] },
    source_key: { type: ['string', 'null'] },
    source_name: { type: ['string', 'null'] },
    source_family: { type: ['string', 'null'] },
    authoritative: { type: ['boolean', 'null'] },
  },
} as const;

export type TwinGraphEdge = FromSchema<typeof TwinGraphEdgeSchema>;

/**
 * Aligned with research_analyst_poc.vw_company_relationship_groups
 */
export const TwinCompanyRelationshipGroupSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    ticker: { type: ['string', 'null'] },
    group_key: { type: ['string', 'null'] },
    group_label: { type: ['string', 'null'] },
    sort_order: { type: ['integer', 'null'] },
    is_default: { type: ['boolean', 'null'] },
    include_all_relationships: { type: ['boolean', 'null'] },
    relationship_types: {
      type: ['array', 'null'],
      items: { type: 'string' },
    },
    edge_count: { type: ['integer', 'null'] },
    node_count: { type: ['integer', 'null'] },
    category_keys: {
      type: ['array', 'null'],
      items: { type: 'string' },
    },
    category_boxes: {},
    node_category_map: {},
    visible_edge_ids: {
      type: ['array', 'null'],
      items: { type: 'string' },
    },
    visible_node_ids: {
      type: ['array', 'null'],
      items: { type: 'string' },
    },
    is_available: { type: ['boolean', 'null'] },
    configuration_version: { type: ['string', 'null'] },
  },
} as const;

export type TwinCompanyRelationshipGroup = FromSchema<
  typeof TwinCompanyRelationshipGroupSchema
>;

/**
 * Aligned with research_analyst_poc.vw_company_suggested_questions
 */
export const TwinCompanySuggestedQuestionSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    ticker: { type: ['string', 'null'] },
    question_id: { type: ['string', 'null'] },
    category_key: { type: ['string', 'null'] },
    category_label: { type: ['string', 'null'] },
    category_sort_order: { type: ['integer', 'null'] },
    question_text: { type: ['string', 'null'] },
    chatbot_query: { type: ['string', 'null'] },
    retrieval_route: { type: ['string', 'null'] },
    question_sort_order: { type: ['integer', 'null'] },
    answerability_status: { type: ['string', 'null'] },
    verification_basis: { type: ['string', 'null'] },
    supporting_predicates: {
      type: ['array', 'null'],
      items: { type: 'string' },
    },
    language_code: { type: ['string', 'null'] },
    snapshot_name: { type: ['string', 'null'] },
    data_cutoff: { type: ['string', 'null'] },
    configuration_version: { type: ['string', 'null'] },
    category_question_count: { type: ['integer', 'null'] },
    chatbot_click_payload: {},
  },
} as const;

export type TwinCompanySuggestedQuestion = FromSchema<
  typeof TwinCompanySuggestedQuestionSchema
>;

/**
 * Row returned by research_analyst_poc.search_company_truth_hybrid_v2
 * and search_company_truth_v2
 */
export const TwinTruthSearchResultSchema = {
  type: 'object',
  additionalProperties: true,
  properties: {
    ticker: { type: ['string', 'null'] },
    subject_name: { type: ['string', 'null'] },
    predicate: { type: ['string', 'null'] },
    object_text: { type: ['string', 'null'] },
    evidence_text: { type: ['string', 'null'] },
    document_title: { type: ['string', 'null'] },
    source_url: { type: ['string', 'null'] },
    source_name: { type: ['string', 'null'] },
    published_at: { type: ['string', 'null'] },
    available_at: { type: ['string', 'null'] },
    answer_type: { type: ['string', 'null'] },
    confidence_score: { type: ['number', 'null'] },
    hybrid_score: { type: ['number', 'null'] },
    rank: { type: ['number', 'null'] },
    score: { type: ['number', 'null'] },
  },
} as const;

export type TwinTruthSearchResult = FromSchema<
  typeof TwinTruthSearchResultSchema
>;
