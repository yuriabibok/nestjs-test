/**
 * CONCEPT: Custom class-validator Constraint
 *
 * When built-in validators aren't enough, you can create custom ones.
 *
 * Steps:
 * 1. Create a class implementing ValidatorConstraintInterface
 * 2. Decorate with @ValidatorConstraint({ async: false/true })
 * 3. Implement validate(value, args) returning boolean
 * 4. Implement defaultMessage() for the error message
 * 5. Use via @Validate(YourConstraint) on DTO properties
 *
 * This validator checks that a task status transition is valid
 * (e.g., can't go from TODO directly to DONE).
 *
 * Note: This validator runs at the DTO level. For context-aware validation
 * (needing the current task status from DB), use a service-level check instead.
 */
import {
  ValidatorConstraint,
  ValidatorConstraintInterface,
  ValidationArguments,
} from 'class-validator';
import {
  TaskStatus,
  VALID_STATUS_TRANSITIONS,
} from '@common/types/discriminated-unions';

@ValidatorConstraint({ name: 'isValidTransition', async: false })
export class IsValidTransitionConstraint
  implements ValidatorConstraintInterface
{
  validate(newStatus: TaskStatus, args: ValidationArguments): boolean {
    // Access other properties on the DTO via args.object
    const currentStatus = (args.object as Record<string, unknown>)[
      'currentStatus'
    ] as TaskStatus | undefined;

    // If no current status provided (new task), any status is valid
    if (!currentStatus) {
      return true;
    }

    const validTransitions = VALID_STATUS_TRANSITIONS[currentStatus];
    return validTransitions.includes(newStatus);
  }

  defaultMessage(args: ValidationArguments): string {
    const currentStatus = (args.object as Record<string, unknown>)[
      'currentStatus'
    ];
    return `Invalid status transition from "${currentStatus}" to "${args.value}"`;
  }
}
