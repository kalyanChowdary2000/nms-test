import { IsNumber, IsOptional, IsString, Min, Max } from 'class-validator';

export class UpdatePinDto {
  @IsNumber()
  @Min(0)
  @Max(15)
  pinNumber: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  @Max(4095)
  adcValue?: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  @Max(1)
  gpioValue?: number;

  @IsString()
  @IsOptional()
  mode?: string;
}

