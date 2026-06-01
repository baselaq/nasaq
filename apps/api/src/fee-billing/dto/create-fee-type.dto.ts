import { IsNumber, IsPositive, IsString, MaxLength, MinLength } from "class-validator";

export class CreateFeeTypeDto {
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name!: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  defaultAmountJod!: number;
}
