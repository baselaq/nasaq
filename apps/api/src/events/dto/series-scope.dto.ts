import { IsIn, IsOptional } from "class-validator";

export type SeriesScope = "one" | "future" | "all";

export class SeriesScopeQueryDto {
  @IsOptional()
  @IsIn(["one", "future", "all"])
  scope?: SeriesScope;
}
