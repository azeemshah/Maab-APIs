import 'reflect-metadata';

const LABEL_METADATA_KEY = Symbol('label');

export function Label(label: string): PropertyDecorator {
  return (target: object, propertyKey: string | symbol) => {
    Reflect.defineMetadata(LABEL_METADATA_KEY, label, target, propertyKey);
  };
}

export function getFieldLabel(
  target: object | undefined,
  propertyKey: string | symbol,
): string | undefined {
  if (!target) return undefined;
  return Reflect.getMetadata(LABEL_METADATA_KEY, target, propertyKey);
}