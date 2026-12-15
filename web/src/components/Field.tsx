import {
  createContext,
  forwardRef,
  useContext,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from 'react';
import {
  Button as AriaButton,
  Input as AriaInput,
  Label as AriaLabel,
  ListBox as AriaListBox,
  ListBoxItem as AriaListBoxItem,
  Select as AriaSelect,
  SelectValue as AriaSelectValue,
  Text as AriaText,
  TextArea as AriaTextArea,
  TextField as AriaTextField,
  type ButtonProps as AriaButtonProps,
  type InputProps as AriaInputProps,
  type LabelProps as AriaLabelProps,
  type ListBoxItemProps as AriaListBoxItemProps,
  type ListBoxProps as AriaListBoxProps,
  type SelectProps as AriaSelectProps,
  type SelectRenderProps as AriaSelectRenderProps,
  type SelectValueProps as AriaSelectValueProps,
  type TextAreaProps as AriaTextAreaProps,
  type TextFieldProps as AriaTextFieldProps,
} from 'react-aria-components';
import { motion } from 'motion/react';
import { Check, ChevronDown } from 'lucide-react';
import { masonSpringSnappy } from '../motion';
import {
  cn,
  MasonOverlayPopover,
  mergeRefs,
  slotClass,
  useCarvedPointerLight,
  useMasonMessages,
  type MasonControlSize,
  type MasonOverlayPopoverProps,
  type MasonStoneFinish,
  type SlotClassNames,
} from '../core';

export type { MasonControlSize };

const INPUT_SIZE_CLASS: Record<MasonControlSize, string> = {
  sm: 'mason-control--sm h-mason-sm px-mason-px-sm text-mason-sm rounded-mason-sm',
  md: 'mason-control--md h-mason-md px-mason-px-md text-mason-md rounded-mason-md',
  lg: 'mason-control--lg h-mason-lg px-mason-px-lg text-mason-lg rounded-mason-md',
};

const SELECT_TRIGGER_SIZE_CLASS: Record<MasonControlSize, string> = {
  sm: 'mason-control--sm h-mason-sm ps-mason-px-sm pe-[9px] text-mason-sm rounded-mason-sm',
  md: 'mason-control--md h-mason-md ps-mason-px-md pe-[11px] text-mason-md rounded-mason-md',
  lg: 'mason-control--lg h-mason-lg ps-mason-px-lg pe-3.5 text-mason-lg rounded-mason-md',
};

const SHELL_ONLY_SIZE_CLASS: Record<MasonControlSize, string> = {
  sm: 'mason-control--sm h-mason-sm text-mason-sm rounded-mason-sm',
  md: 'mason-control--md h-mason-md text-mason-md rounded-mason-md',
  lg: 'mason-control--lg h-mason-lg text-mason-lg rounded-mason-md',
};

export type InputSlot = 'shell' | 'input' | 'leadingIcon' | 'trailingIcon';

export interface InputProps extends Omit<AriaInputProps, 'className' | 'size'> {
  size?: MasonControlSize;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
  className?: string;
  classNames?: SlotClassNames<InputSlot>;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    size,
    leadingIcon,
    trailingIcon,
    className,
    classNames,
    ...props
  },
  ref,
) {
  const hasIcons = Boolean(leadingIcon || trailingIcon);
  const inputLightRef = useCarvedPointerLight<HTMLInputElement>({
    disabled: Boolean(props.disabled) || hasIcons,
  });
  const shellLightRef = useCarvedPointerLight<HTMLDivElement>({
    disabled: Boolean(props.disabled) || !hasIcons,
  });
  const sizeClass = size
    ? INPUT_SIZE_CLASS[size]
    : 'h-mason-control px-mason-px-md text-mason-md rounded-mason-md';
  if (!hasIcons) {
    return (
      <AriaInput
        {...props}
        ref={mergeRefs(inputLightRef, ref)}
        data-slot="input"
        data-mason-depth="carved"
        data-mason-control={size}
        className={cn(
          'mason-input w-full font-mason-sans text-mason-ink caret-[var(--mason-caret)]',
          sizeClass,
          classNames?.input,
          className,
        )}
      />
    );
  }
  return (
    <div
      ref={shellLightRef}
      data-slot="input-shell"
      data-mason-depth="carved"
      data-mason-control={size}
      className={cn(
        'mason-input-shell flex items-center gap-[9px] w-full font-mason-sans text-mason-ink',
        sizeClass,
        classNames?.shell,
        className,
      )}
      data-disabled={props.disabled ? '' : undefined}
      data-invalid={props['aria-invalid'] ? '' : undefined}
    >
      {leadingIcon && (
        <span
          data-slot="leading-icon"
          className={slotClass(
            'mason-input-icon mason-input-icon--leading inline-flex items-center justify-center shrink-0',
            classNames,
            'leadingIcon',
          )}
          aria-hidden="true"
        >
          {leadingIcon}
        </span>
      )}
      <AriaInput
        {...props}
        ref={ref}
        data-slot="input"
        className={slotClass(
          'mason-input-bare flex-1 min-w-0 h-full border-0 bg-transparent text-mason-ink caret-[var(--mason-caret)] font-mason-sans text-[length:inherit] outline-none placeholder:text-mason-placeholder',
          classNames,
          'input',
        )}
      />
      {trailingIcon && (
        <span
          data-slot="trailing-icon"
          className={slotClass(
            'mason-input-icon mason-input-icon--trailing inline-flex items-center justify-center shrink-0',
            classNames,
            'trailingIcon',
          )}
          aria-hidden="true"
        >
          {trailingIcon}
        </span>
      )}
    </div>
  );
});

export interface TextAreaProps extends Omit<AriaTextAreaProps, 'className'> {
  className?: string;
}

export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(function TextArea(
  { className, ...props },
  ref,
) {
  const lightRef = useCarvedPointerLight<HTMLTextAreaElement>({
    disabled: Boolean(props.disabled),
  });
  return (
    <AriaTextArea
      {...props}
      ref={mergeRefs(lightRef, ref)}
      data-slot="textarea"
      data-mason-depth="carved"
      className={cn(
        'mason-textarea w-full px-mason-px-md py-2.5 min-h-[82px] resize-y font-mason-sans text-mason-md leading-[1.55] text-mason-ink caret-[var(--mason-caret)] rounded-mason-md placeholder:text-mason-placeholder',
        className,
      )}
    />
  );
});

export type FieldSlot = 'root' | 'label' | 'input' | 'description' | 'error';

export interface FieldProps extends Omit<AriaTextFieldProps, 'className' | 'children'> {
  label: ReactNode;
  value: string;
  onChange: (value: string) => void;
  size?: MasonControlSize;
  placeholder?: string;
  description?: ReactNode;
  errorMessage?: ReactNode;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
  multiline?: boolean;
  rows?: number;
  type?: string;
  required?: boolean;
  className?: string;
  inputClassName?: string;
  classNames?: SlotClassNames<FieldSlot>;
}

export const Field = forwardRef<HTMLDivElement, FieldProps>(function Field(
  {
    label,
    value,
    onChange,
    size,
    placeholder,
    description,
    errorMessage,
    leadingIcon,
    trailingIcon,
    multiline = false,
    rows = 3,
    type = 'text',
    required = false,
    isRequired,
    className,
    inputClassName,
    classNames,
    ...props
  },
  ref,
) {
  const isInvalid = Boolean(errorMessage) || props.isInvalid;
  return (
    <AriaTextField
      {...props}
      ref={ref}
      value={value}
      onChange={onChange}
      isRequired={isRequired ?? required}
      isInvalid={isInvalid}
      data-slot="field"
      className={cn('mason-field flex flex-col gap-1.5', classNames?.root, className)}
    >
      <AriaLabel
        data-slot="label"
        className={slotClass(
          'mason-label text-[12px] font-semibold text-mason-ink tracking-[-0.01em]',
          classNames,
          'label',
        )}
      >
        {label}
      </AriaLabel>
      {multiline ? (
        <TextArea
          placeholder={placeholder}
          rows={rows}
          className={cn(classNames?.input, inputClassName)}
        />
      ) : (
        <Input
          size={size}
          type={type}
          placeholder={placeholder}
          leadingIcon={leadingIcon}
          trailingIcon={trailingIcon}
          className={cn(classNames?.input, inputClassName)}
        />
      )}
      {description && !errorMessage && (
        <AriaText
          slot="description"
          data-slot="description"
          className={slotClass(
            'mason-field-hint text-[11.5px] text-mason-muted leading-[1.45]',
            classNames,
            'description',
          )}
        >
          {description}
        </AriaText>
      )}
      {errorMessage && (
        <AriaText
          slot="errorMessage"
          data-slot="error"
          className={slotClass(
            'mason-field-error text-[11.5px] text-mason-rose leading-[1.45]',
            classNames,
            'error',
          )}
        >
          {errorMessage}
        </AriaText>
      )}
    </AriaTextField>
  );
});

/* ============================================================================
 * Compound Select Primitives (HeroUI v3 / shadcn dual-layer pattern)
 * ========================================================================== */

export type SelectSlot =
  | 'root'
  | 'label'
  | 'trigger'
  | 'value'
  | 'indicator'
  | 'popover'
  | 'listbox'
  | 'item'
  | 'description'
  | 'error';

interface SelectCompoundContextValue {
  isOpen: boolean;
  size?: MasonControlSize;
  stone?: MasonStoneFinish;
  classNames?: SlotClassNames<SelectSlot>;
}

const SelectCompoundContext = createContext<SelectCompoundContextValue>({
  isOpen: false,
});

export interface SelectRootProps<T extends object = object>
  extends Omit<AriaSelectProps<T>, 'className' | 'children'> {
  size?: MasonControlSize;
  stone?: MasonStoneFinish;
  className?: string;
  classNames?: SlotClassNames<SelectSlot>;
  children: ReactNode | ((values: AriaSelectRenderProps) => ReactNode);
}

export function SelectRoot<T extends object = object>({
  size,
  stone,
  className,
  classNames,
  children,
  ...props
}: SelectRootProps<T>) {
  return (
    <AriaSelect
      {...props}
      data-slot="select"
      className={cn('mason-select-root flex flex-col gap-1.5 w-full', className)}
    >
      {(renderProps) => (
        <SelectCompoundContext.Provider
          value={{ isOpen: renderProps.isOpen, size, stone, classNames }}
        >
          {typeof children === 'function' ? children(renderProps) : children}
        </SelectCompoundContext.Provider>
      )}
    </AriaSelect>
  );
}

export interface SelectLabelProps extends Omit<AriaLabelProps, 'className'> {
  className?: string;
}

export function SelectLabel({ className, ...props }: SelectLabelProps) {
  const { classNames } = useContext(SelectCompoundContext);
  return (
    <AriaLabel
      {...props}
      data-slot="label"
      className={cn(
        'mason-label text-[12px] font-semibold text-mason-ink tracking-[-0.01em]',
        classNames?.label,
        className,
      )}
    />
  );
}

export interface SelectTriggerProps extends Omit<AriaButtonProps, 'className'> {
  size?: MasonControlSize;
  className?: string;
}

export const SelectTrigger = forwardRef<HTMLButtonElement, SelectTriggerProps>(
  function SelectTrigger({ size, className, ...props }, ref) {
    const ctx = useContext(SelectCompoundContext);
    const lightRef = useCarvedPointerLight<HTMLButtonElement>({
      active: ctx.isOpen,
      disabled: Boolean(props.isDisabled),
    });
    const resolvedSize = size ?? ctx.size;
    const sizeClass = resolvedSize
      ? SELECT_TRIGGER_SIZE_CLASS[resolvedSize]
      : 'h-mason-control ps-mason-px-md pe-[11px] text-mason-md rounded-mason-md';
    return (
      <AriaButton
        {...props}
        ref={mergeRefs(lightRef, ref)}
        data-slot="trigger"
        data-mason-depth="carved"
        data-mason-control={resolvedSize}
        className={cn(
          'mason-select mason-select-trigger flex items-center justify-between gap-2 w-full font-mason-sans text-mason-ink text-start cursor-pointer select-none',
          sizeClass,
          ctx.classNames?.trigger,
          className,
        )}
      />
    );
  },
);

export interface SelectValueProps<T extends object = object>
  extends Omit<AriaSelectValueProps<T>, 'className'> {
  className?: string;
}

export function SelectValue<T extends object = object>({
  className,
  ...props
}: SelectValueProps<T>) {
  const { classNames } = useContext(SelectCompoundContext);
  return (
    <AriaSelectValue
      {...props}
      data-slot="value"
      className={cn('mason-select-value truncate', classNames?.value, className)}
    />
  );
}

export interface SelectIndicatorProps {
  className?: string;
  children?: ReactNode;
}

export function SelectIndicator({ className, children }: SelectIndicatorProps) {
  const { isOpen, classNames } = useContext(SelectCompoundContext);
  return (
    <motion.span
      data-slot="indicator"
      className={cn(
        'mason-select-chevron inline-flex items-center justify-center shrink-0',
        classNames?.indicator,
        className,
      )}
      aria-hidden="true"
      initial={false}
      animate={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
      transition={masonSpringSnappy}
    >
      {children ?? <ChevronDown size={15} />}
    </motion.span>
  );
}

export interface SelectPopoverProps extends MasonOverlayPopoverProps {}

export function SelectPopover({
  className,
  motionClassName,
  containerPadding = 12,
  stone,
  ...props
}: SelectPopoverProps) {
  const ctx = useContext(SelectCompoundContext);
  return (
    <MasonOverlayPopover
      {...props}
      stone={stone ?? ctx.stone}
      containerPadding={containerPadding}
      className={cn(
        'mason-select-popover min-w-[var(--trigger-width)] max-w-[min(360px,calc(100vw-24px))] p-[5px] rounded-[14px] overflow-hidden',
        ctx.classNames?.popover,
        className,
      )}
      motionClassName={cn('mason-select-popover-motion w-full', motionClassName)}
    />
  );
}

export interface SelectListBoxProps<T extends object = object>
  extends Omit<AriaListBoxProps<T>, 'className'> {
  className?: string;
}

export function SelectListBox<T extends object = object>({
  className,
  ...props
}: SelectListBoxProps<T>) {
  const { classNames } = useContext(SelectCompoundContext);
  return (
    <AriaListBox
      {...props}
      data-slot="listbox"
      className={cn(
        'mason-select-listbox flex flex-col gap-0.5 max-h-[min(360px,calc(var(--available-height,360px)-16px))] overflow-y-auto outline-none',
        classNames?.listbox,
        className,
      )}
    />
  );
}

export interface SelectItemProps<T extends object = object>
  extends Omit<AriaListBoxItemProps<T>, 'className' | 'children'> {
  icon?: ReactNode;
  description?: ReactNode;
  badge?: ReactNode;
  showCheck?: boolean;
  className?: string;
  children?: ReactNode;
}

export function SelectItem<T extends object = object>({
  icon,
  description,
  badge,
  showCheck = true,
  className,
  children,
  textValue,
  ...props
}: SelectItemProps<T>) {
  const { classNames } = useContext(SelectCompoundContext);
  const resolvedTextValue =
    textValue ?? (typeof children === 'string' ? children : undefined);

  return (
    <AriaListBoxItem
      {...props}
      textValue={resolvedTextValue}
      data-slot="item"
      className={cn(
        'mason-select-option flex items-center gap-2.5 px-2.5 py-2 rounded-[8.5px] text-mason-md cursor-pointer outline-none select-none',
        classNames?.item,
        className,
      )}
    >
      {icon && (
        <span
          className="mason-select-option-icon inline-grid place-items-center size-[26px] rounded-[7px] shrink-0"
          aria-hidden="true"
        >
          {icon}
        </span>
      )}
      <span className="mason-select-option-copy flex flex-col gap-0.5 min-w-0 flex-1">
        <AriaText slot="label" className="mason-select-option-label leading-[1.3] truncate">
          {children}
        </AriaText>
        {description && (
          <AriaText
            slot="description"
            elementType="small"
            className="mason-select-option-desc text-[11px] leading-[1.35] text-mason-muted"
          >
            {description}
          </AriaText>
        )}
      </span>
      {badge && <span className="mason-select-option-badge shrink-0">{badge}</span>}
      {showCheck && (
        <span
          className="mason-select-option-check inline-grid place-items-center size-4 shrink-0 text-mason-emerald"
          aria-hidden="true"
        >
          <Check size={14} strokeWidth={2.5} className="mason-select-check-glyph" />
        </span>
      )}
    </AriaListBoxItem>
  );
}

export function SelectDescription({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const { classNames } = useContext(SelectCompoundContext);
  return (
    <AriaText
      slot="description"
      data-slot="description"
      className={cn(
        'mason-field-hint text-[11.5px] text-mason-muted leading-[1.45]',
        classNames?.description,
        className,
      )}
    >
      {children}
    </AriaText>
  );
}

export function SelectErrorMessage({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const { classNames } = useContext(SelectCompoundContext);
  return (
    <AriaText
      slot="errorMessage"
      data-slot="error"
      className={cn(
        'mason-field-error text-[11.5px] text-mason-rose leading-[1.45]',
        classNames?.error,
        className,
      )}
    >
      {children}
    </AriaText>
  );
}

export const Select = Object.assign(SelectRoot, {
  Root: SelectRoot,
  Label: SelectLabel,
  Trigger: SelectTrigger,
  Value: SelectValue,
  Indicator: SelectIndicator,
  Popover: SelectPopover,
  ListBox: SelectListBox,
  Item: SelectItem,
  Description: SelectDescription,
  ErrorMessage: SelectErrorMessage,
});

/* ============================================================================
 * High-Level Preset: SelectField (built cleanly atop Compound Select.*)
 * ========================================================================== */

export interface SelectOption {
  value: string;
  label: string;
  description?: string;
  icon?: ReactNode;
  badge?: ReactNode;
  disabled?: boolean;
}

export interface SelectFieldProps {
  id?: string;
  name?: string;
  label?: ReactNode;
  'aria-label'?: string;
  options: readonly SelectOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  size?: MasonControlSize;
  stone?: MasonStoneFinish;
  description?: ReactNode;
  errorMessage?: ReactNode;
  isInvalid?: boolean;
  disabled?: boolean;
  isDisabled?: boolean;
  required?: boolean;
  className?: string;
  selectClassName?: string;
  classNames?: SlotClassNames<SelectSlot>;
}

export const SelectField = forwardRef<HTMLDivElement, SelectFieldProps>(function SelectField(
  {
    id,
    name,
    label,
    'aria-label': ariaLabel,
    options,
    value,
    onChange,
    placeholder,
    size,
    stone,
    description,
    errorMessage,
    isInvalid,
    disabled,
    isDisabled,
    required,
    className,
    selectClassName,
    classNames,
  },
  ref,
) {
  const messages = useMasonMessages();
  const resolvedPlaceholder = placeholder ?? messages.selectPlaceholder;
  const invalid = Boolean(errorMessage) || Boolean(isInvalid);
  const resolvedDisabled = Boolean(isDisabled ?? disabled);
  const selectedOption = options.find((opt) => opt.value === value);

  return (
    <div
      ref={ref}
      data-slot="root"
      className={cn('mason-field mason-select-field flex flex-col gap-1.5', classNames?.root, className)}
      data-invalid={invalid ? '' : undefined}
      data-disabled={resolvedDisabled ? '' : undefined}
    >
      <Select.Root
        id={id}
        name={name}
        aria-label={label ? undefined : ariaLabel ?? resolvedPlaceholder}
        selectedKey={value || null}
        onSelectionChange={(key) => {
          if (key !== null) onChange(String(key));
        }}
        isDisabled={resolvedDisabled}
        isInvalid={invalid}
        isRequired={required}
        placeholder={resolvedPlaceholder}
        size={size}
        stone={stone}
        classNames={classNames}
      >
        {label && <Select.Label>{label}</Select.Label>}
        <Select.Trigger className={selectClassName}>
          <span className="mason-select-value-wrap inline-flex items-center gap-2 min-w-0 flex-1">
            {selectedOption?.icon && (
              <span
                className="mason-select-leading-icon inline-flex items-center justify-center text-mason-muted shrink-0"
                aria-hidden="true"
              >
                {selectedOption.icon}
              </span>
            )}
            <Select.Value>
              {({ isPlaceholder }) =>
                isPlaceholder ? resolvedPlaceholder : (selectedOption?.label ?? value)
              }
            </Select.Value>
          </span>
          <Select.Indicator />
        </Select.Trigger>
        {description && !errorMessage && (
          <Select.Description>{description}</Select.Description>
        )}
        {errorMessage && <Select.ErrorMessage>{errorMessage}</Select.ErrorMessage>}
        <Select.Popover>
          <Select.ListBox>
            {options.map((option) => (
              <Select.Item
                key={option.value}
                id={option.value}
                textValue={option.label}
                isDisabled={option.disabled}
                icon={option.icon}
                description={option.description}
                badge={option.badge}
              >
                {option.label}
              </Select.Item>
            ))}
          </Select.ListBox>
        </Select.Popover>
      </Select.Root>
    </div>
  );
});

export interface NativeSelectProps
  extends Omit<ComponentPropsWithoutRef<'select'>, 'size' | 'className'> {
  size?: MasonControlSize;
  leadingIcon?: ReactNode;
  className?: string;
  selectClassName?: string;
}

/**
 * Carved-stone native `<select>` primitive.
 * Preserves native `<select>` DOM semantics (mobile wheel pickers, form integration,
 * and Playwright `.selectOption()`) while matching Mason UI's carved recess geometry,
 * single animated chevron, full-width disabled state, and 120fps pointer rim-light.
 */
export const NativeSelect = forwardRef<HTMLSelectElement, NativeSelectProps>(function NativeSelect(
  {
    size,
    leadingIcon,
    disabled,
    className,
    selectClassName,
    children,
    ...props
  },
  ref,
) {
  const lightRef = useCarvedPointerLight<HTMLDivElement>({ disabled: Boolean(disabled) });
  const sizeClass = size
    ? SHELL_ONLY_SIZE_CLASS[size]
    : 'h-mason-control text-mason-md rounded-mason-md';
  return (
    <div
      ref={lightRef}
      data-slot="native-select-shell"
      data-mason-depth="carved"
      data-mason-control={size}
      data-disabled={disabled ? '' : undefined}
      data-invalid={props['aria-invalid'] ? '' : undefined}
      className={cn(
        'mason-input-shell mason-native-select-shell relative flex items-center gap-[9px] w-full p-0 font-mason-sans text-mason-ink',
        sizeClass,
        className,
      )}
    >
      {leadingIcon && (
        <span
          className="mason-input-icon mason-input-icon--leading inline-flex items-center justify-center shrink-0"
          aria-hidden="true"
        >
          {leadingIcon}
        </span>
      )}
      <select
        {...props}
        ref={ref}
        disabled={disabled}
        data-slot="native-select"
        className={cn('mason-native-select', selectClassName)}
      >
        {children}
      </select>
      <span
        className="mason-native-select-chevron inline-flex items-center justify-center pointer-events-none"
        aria-hidden="true"
      >
        <ChevronDown size={15} />
      </span>
    </div>
  );
});

export { AriaTextField as TextField, AriaLabel as Label };
