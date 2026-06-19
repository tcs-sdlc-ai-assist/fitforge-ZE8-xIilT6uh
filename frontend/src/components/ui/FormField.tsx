import clsx from 'clsx';
import { useId } from 'react';

interface FormFieldProps {
  label: string;
  name: string;
  type?: string;
  error?: string;
  required?: boolean;
  placeholder?: string;
  value?: string;
  onChange?: React.ChangeEventHandler<HTMLInputElement>;
  disabled?: boolean;
}

export const FormField: React.FC<FormFieldProps> = ({
  label,
  name,
  type = 'text',
  error,
  required = false,
  placeholder,
  value,
  onChange,
  disabled = false,
}) => {
  const generatedId = useId();
  const inputId = `field-${name}-${generatedId}`;
  const errorId = `${inputId}-error`;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={inputId} className="text-sm font-medium text-neutral-700">
        {label}
        {required && <span className="ml-0.5 text-error-500">*</span>}
      </label>
      <input
        id={inputId}
        name={name}
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        disabled={disabled}
        aria-required={required}
        aria-invalid={!!error}
        aria-describedby={error ? errorId : undefined}
        className={clsx(
          'border rounded-lg px-3 py-2 text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-offset-0',
          error
            ? 'border-error-500 focus:ring-error-500 focus:border-error-500'
            : 'border-neutral-300 focus:ring-primary-500 focus:border-primary-500',
          disabled && 'cursor-not-allowed bg-neutral-100 opacity-60',
        )}
      />
      {error && (
        <p id={errorId} role="alert" className="text-sm text-error-600">
          {error}
        </p>
      )}
    </div>
  );
};
