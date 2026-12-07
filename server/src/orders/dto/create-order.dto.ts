import {
  ArrayMinSize,
  IsArray,
  IsEmail,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class OrderItemDto {
  @IsUUID()
  productId: string;

  @IsInt()
  @Min(1)
  @Max(100)
  quantity: number;

  @IsOptional()
  @IsString()
  @MaxLength(191)
  note?: string;
}

export class CreateOrderDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(191)
  @Matches(/\S/, {
    message: 'Customer name cannot contain only whitespace',
  })
  customerName: string;

  @IsEmail()
  @MaxLength(191)
  email: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(191)
  @Matches(/^\+?[0-9\s()-]{7,20}$/, {
    message: 'Phone number has an invalid format',
  })
  phone: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(191)
  @Matches(/\S/, {
    message: 'Address cannot contain only whitespace',
  })
  address: string;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  items: OrderItemDto[];
}
