import { Type } from "class-transformer";
import { ArrayMinSize, IsArray, IsNumber, IsPositive, IsString, Length, ValidateNested } from "class-validator";

export class PaymentSessionDto {
    @IsString()
    currency!: string

    @IsArray()
    @ArrayMinSize(1)
    @ValidateNested({ each: true })
    @Type(() => PaymentSessionItemDto)
    items!: PaymentSessionItemDto[]

    @IsString()
    orderId!: string;
}

export class PaymentSessionItemDto {
    @IsString()
    name!: string;

    @IsNumber()
    @IsPositive()
    price!: number;

    @IsNumber()
    @IsPositive()
    quantity!: number
}

export class BookPaymentSessionItemDto {

    @IsString()
    title!: string;

    @IsString()
    author!: string;

    @IsNumber()
    @IsPositive()
    price!: number;

    @IsNumber()
    @IsPositive()
    quantity!: number
}


export class BookPaymentSessionDto {
    @IsString()
    currency!: string;

    @IsArray()
    @ArrayMinSize(1)
    @ValidateNested({ each: true })
    @Type(() => BookPaymentSessionItemDto)
    items!: BookPaymentSessionItemDto[];

    @IsString()
    orderId!: string;
}