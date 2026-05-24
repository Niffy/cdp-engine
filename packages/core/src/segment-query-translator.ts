import type { ConditionNode, EsQueryDsl, GroupCondition, LeafCondition, SegmentQuery } from "../types/segment";

export class SegmentQueryTranslator {
  translate(query: SegmentQuery): EsQueryDsl {
    return { query: this.translateNode(query.root) };
  }

  private translateNode(node: ConditionNode): Record<string, unknown> {
    if (node.type === "group") return this.translateGroup(node);
    return this.translateLeaf(node);
  }

  private translateGroup(node: GroupCondition): Record<string, unknown> {
    const clauses = node.conditions.map((c) => this.translateNode(c));
    const key = node.logic === "AND" ? "must" : "should";
    return { bool: { [key]: clauses } };
  }

  private translateLeaf(node: LeafCondition): Record<string, unknown> {
    const { field, operator, value } = node;

    switch (operator) {
      case "eq":
        return { term: { [field]: value } };
      case "neq":
        return { bool: { must_not: [{ term: { [field]: value } }] } };
      case "gt":
        return { range: { [field]: { gt: value } } };
      case "gte":
        return { range: { [field]: { gte: value } } };
      case "lt":
        return { range: { [field]: { lt: value } } };
      case "lte":
        return { range: { [field]: { lte: value } } };
      case "contains":
        return { match: { [field]: value } };
      case "not_contains":
        return { bool: { must_not: [{ match: { [field]: value } }] } };
      case "exists":
        return { exists: { field } };
      case "not_exists":
        return { bool: { must_not: [{ exists: { field } }] } };
      default: {
        const _exhaustive: never = operator;
        throw new Error(`Unknown operator: ${String(_exhaustive)}`);
      }
    }
  }
}
