// Segment condition DSL — produced by the UI, consumed by SegmentQueryTranslator

export type ConditionOperator =
  | "eq"
  | "neq"
  | "gt"
  | "gte"
  | "lt"
  | "lte"
  | "contains"
  | "not_contains"
  | "exists"
  | "not_exists";

export type LeafCondition = {
  type: "leaf";
  field: string;
  operator: ConditionOperator;
  value?: unknown;
};

export type GroupCondition = {
  type: "group";
  logic: "AND" | "OR";
  conditions: ConditionNode[];
};

export type ConditionNode = LeafCondition | GroupCondition;

export type SegmentQuery = {
  tenantId: string;
  root: ConditionNode;
};

// Elasticsearch query DSL output shape (minimal — extend as needed)
export type EsQueryDsl = {
  query: Record<string, unknown>;
};
