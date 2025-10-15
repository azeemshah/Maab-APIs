import { BadRequestException, ValidationError } from '@nestjs/common';
import { getFieldLabel } from 'src/decorators/label.decorator';

export function validationExceptionFactory(errors: ValidationError[]) {
  const formattedErrors: Record<string, string[]> = {};

  errors.forEach((error) => {
    const label = getFieldLabel(error.target, error.property) || error.property;

    if (error.constraints) {
      // Replace property name in each message with label
      formattedErrors[error.property] = Object.values(error.constraints).map(
        (msg) => msg.replace(error.property, label),
      );
    }
  });

  return new BadRequestException({
    message: 'Validation failed',
    errors: formattedErrors,
  });
}