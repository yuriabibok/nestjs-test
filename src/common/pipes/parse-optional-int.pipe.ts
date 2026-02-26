/**
 * CONCEPT: Custom Pipe - Validation & Transformation
 *
 * Pipes operate on route handler arguments BEFORE they reach the handler.
 * Two main roles:
 * 1. Transformation: convert input data (e.g., string → number)
 * 2. Validation: validate input data and throw if invalid
 *
 * This pipe converts a string to an integer, but allows undefined values
 * to pass through (useful for optional query params with defaults).
 *
 * Built-in pipes include: ParseIntPipe, ParseBoolPipe, ParseUUIDPipe,
 * ValidationPipe, DefaultValuePipe, ParseArrayPipe, ParseEnumPipe.
 *
 * REQUEST LIFECYCLE: Pipes run AFTER guards and interceptors (pre-handler),
 * BEFORE the route handler.
 */
import {
  PipeTransform,
  Injectable,
  ArgumentMetadata,
  BadRequestException,
} from '@nestjs/common';

@Injectable()
export class ParseOptionalIntPipe implements PipeTransform<string | undefined, number | undefined> {
  constructor(private readonly defaultValue?: number) {}

  transform(
    value: string | undefined,
    metadata: ArgumentMetadata,
  ): number | undefined {
    // Allow undefined/null to pass through (or use default)
    if (value === undefined || value === null || value === '') {
      return this.defaultValue;
    }

    const parsed = parseInt(value, 10);
    if (isNaN(parsed)) {
      throw new BadRequestException(
        `Validation failed: "${metadata.data}" must be an integer, received "${value}"`,
      );
    }

    return parsed;
  }
}
