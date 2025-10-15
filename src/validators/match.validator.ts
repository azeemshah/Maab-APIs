import {
  registerDecorator,
  ValidationOptions,
  ValidationArguments,
} from 'class-validator';
import { getFieldLabel } from 'src/decorators/label.decorator';

/**
 * Custom decorator to check if the value of one property matches the value of another property.
 * @param property The name of the property to compare against (e.g., 'new_password').
 * @param validationOptions Optional validation options.
 */
export function Match(property: string, validationOptions?: ValidationOptions) {
  return (object: any, propertyName: string) => {
    registerDecorator({
      name: 'match',
      target: object.constructor,
      propertyName: propertyName,
      constraints: [property],
      options: validationOptions,
      validator: {
        validate(value: any, args: ValidationArguments) {
          const [relatedPropertyName] = args.constraints;
          const relatedValue = (args.object as any)[relatedPropertyName];
          return value === relatedValue;
        },
        defaultMessage(args: ValidationArguments) {
          const [relatedPropertyName] = args.constraints;
          
          // --- MODIFICATION HERE ---
          
          // 1. Get the label for the property being validated (e.g., 'confirm_password')
          const currentPropertyLabel = getFieldLabel(args.object.constructor.prototype, args.property) || args.property;

          // 2. Get the label for the related property (e.g., 'new_password')
          const relatedPropertyLabel = getFieldLabel(args.object.constructor.prototype, relatedPropertyName) || relatedPropertyName;

          // Return the message using the labels
          return `${currentPropertyLabel} must match ${relatedPropertyLabel}`;
        },
      },
    });
  };
}