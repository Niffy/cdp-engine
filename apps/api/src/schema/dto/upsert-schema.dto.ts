import { IsObject } from "class-validator";

export class UpsertSchemaDto {
  @IsObject()
  schema!: Record<string, unknown>;
}
