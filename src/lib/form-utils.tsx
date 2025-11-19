import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Field, FieldContent, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { CalendarIcon, Check, ChevronsUpDown, Eye, EyeOff, LucideIcon, X } from "lucide-react";
import { useState } from "react";
import { Controller, FieldValues, Path, UseFormReturn } from "react-hook-form";

interface FormInputProps<T extends FieldValues> {
  form: UseFormReturn<T>;
  name: Path<T>;
  label: string;
  props?: React.InputHTMLAttributes<HTMLInputElement>;
  icon?: LucideIcon;
  readOnly?: boolean;
  onIconClick?: () => void;
}

export function FormInput<T extends FieldValues>({
  form,
  name,
  label,
  props,
  icon: Icon,
  onIconClick,
}: Readonly<FormInputProps<T>>) {
  return (
    <Controller
      control={form.control}
      name={name}
      render={({ field, fieldState }) => (
        <Field>
          <FieldLabel htmlFor={name}>{label}</FieldLabel>
          <FieldContent className="relative">
            <Input
              id={name}
              {...field}
              aria-invalid={fieldState.invalid}
              value={field.value ?? ""}
              onChange={(e) => {
                const value = props?.type === "number" ? e.target.valueAsNumber : e.target.value;
                field.onChange(value);
              }}
              {...props}
            />
            {Icon && (
              <Icon
                className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer text-gray-500"
                size={16}
                onClick={onIconClick}
              />
            )}
            <FieldError>{form.formState.errors[name]?.message as string}</FieldError>
          </FieldContent>
        </Field>
      )}
    />
  );
}

interface FormPasswordInputProps<T extends FieldValues> {
  form: UseFormReturn<T>;
  name: Path<T>;
  label: string;
  props?: Omit<React.InputHTMLAttributes<HTMLInputElement>, "type">;
}

export function FormPasswordInput<T extends FieldValues>({
  form,
  name,
  label,
  props,
}: Readonly<FormPasswordInputProps<T>>) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <Controller
      control={form.control}
      name={name}
      render={({ field, fieldState }) => (
        <Field>
          <FieldLabel htmlFor={name}>{label}</FieldLabel>
          <FieldContent>
            <div className="relative">
              <Input
                id={name}
                type={showPassword ? "text" : "password"}
                {...field}
                aria-invalid={fieldState.invalid}
                value={field.value ?? ""}
                {...props}
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-muted-foreground hover:text-foreground absolute top-1/2 right-3 -translate-y-1/2 transition-colors"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <FieldError>{form.formState.errors[name]?.message as string}</FieldError>
          </FieldContent>
        </Field>
      )}
    />
  );
}

interface FormTextareaProps<T extends FieldValues> {
  form: UseFormReturn<T>;
  name: Path<T>;
  label: string;
  props?: React.TextareaHTMLAttributes<HTMLTextAreaElement>;
}

export function FormTextarea<T extends FieldValues>({
  form,
  name,
  label,
  props,
}: Readonly<FormTextareaProps<T>>) {
  return (
    <Controller
      control={form.control}
      name={name}
      render={({ field, fieldState }) => (
        <Field>
          <FieldLabel htmlFor={name}>{label}</FieldLabel>
          <FieldContent>
            <Textarea
              id={name}
              {...field}
              aria-invalid={fieldState.invalid}
              value={field.value ?? ""}
              {...props}
            />
            <FieldError>{form.formState.errors[name]?.message as string}</FieldError>
          </FieldContent>
        </Field>
      )}
    />
  );
}

interface FormSelectProps<T extends FieldValues> {
  form: UseFormReturn<T>;
  name: Path<T>;
  label: string;
  options: readonly string[] | { value: string; label: string }[];
  placeholder?: string;
  selectLabel?: string;
}

export function FormSelect<T extends FieldValues>({
  form,
  name,
  label,
  options,
  placeholder = "Select an option",
  selectLabel,
}: Readonly<FormSelectProps<T>>) {
  const isObjectArray = (opts: typeof options): opts is { value: string; label: string }[] => {
    return opts.length > 0 && typeof opts[0] === "object";
  };

  return (
    <Controller
      control={form.control}
      name={name}
      render={({ field, fieldState }) => (
        <Field>
          <FieldLabel htmlFor={name}>{label}</FieldLabel>
          <FieldContent>
            <Select value={field.value as string} onValueChange={field.onChange}>
              <SelectTrigger id={name} className="w-full" aria-invalid={fieldState.invalid}>
                <SelectValue placeholder={placeholder} />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {selectLabel && <SelectLabel>{selectLabel}</SelectLabel>}
                  {isObjectArray(options)
                    ? options.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))
                    : options.map((opt) => (
                        <SelectItem key={opt} value={opt}>
                          {opt}
                        </SelectItem>
                      ))}
                </SelectGroup>
              </SelectContent>
            </Select>
            <FieldError>{form.formState.errors[name]?.message as string}</FieldError>
          </FieldContent>
        </Field>
      )}
    />
  );
}

interface FormComboboxProps<T extends FieldValues> {
  form: UseFormReturn<T>;
  name: Path<T>;
  label: string;
  options: { value: number | string; label: string }[];
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
}

export function FormCombobox<T extends FieldValues>({
  form,
  name,
  label,
  options,
  placeholder = "Select an option",
  searchPlaceholder = "Search...",
  emptyText = "No results",
}: Readonly<FormComboboxProps<T>>) {
  const [open, setOpen] = useState(false);

  return (
    <Controller
      control={form.control}
      name={name}
      render={({ field, fieldState }) => (
        <Field>
          <FieldLabel>{label}</FieldLabel>
          <FieldContent>
            <Popover open={open} onOpenChange={setOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className="w-full justify-between font-normal"
                  aria-invalid={fieldState.invalid}
                >
                  {field.value ? options.find((c) => c.value === field.value)?.label : placeholder}
                  <ChevronsUpDown className="opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0">
                <Command>
                  <CommandInput placeholder={searchPlaceholder} />
                  <CommandList>
                    <CommandEmpty>{emptyText}</CommandEmpty>
                    <CommandGroup>
                      {options.map((option) => (
                        <CommandItem
                          key={option.value}
                          onSelect={() => {
                            field.onChange(option.value);
                            setOpen(false);
                          }}
                        >
                          {option.label}
                          {field.value === option.value && <Check className="ml-auto h-4 w-4" />}
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
            <FieldError>{form.formState.errors[name]?.message as string}</FieldError>
          </FieldContent>
        </Field>
      )}
    />
  );
}

interface FormDateProps<T extends FieldValues> {
  form: UseFormReturn<T>;
  name: Path<T>;
  label: string;
  placeholder?: string;
  disablePast?: boolean;
  disableFuture?: boolean;
}

export function FormDate<T extends FieldValues>({
  form,
  name,
  label,
  placeholder = "Pick a date",
  disablePast = false,
  disableFuture = false,
}: Readonly<FormDateProps<T>>) {
  const [open, setOpen] = useState(false);

  const formatDate = (date: Date | undefined) => {
    if (!date) return undefined;
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return (
    <Controller
      control={form.control}
      name={name}
      render={({ field, fieldState }) => (
        <Field>
          <FieldLabel>{label}</FieldLabel>
          <FieldContent>
            <Popover open={open} onOpenChange={setOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal",
                    !field.value && "text-muted-foreground",
                  )}
                  aria-invalid={fieldState.invalid}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {field.value ? formatDate(field.value as Date) : placeholder}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={field.value as Date | undefined}
                  onSelect={(date) => {
                    field.onChange(date);
                    setOpen(false);
                  }}
                  disabled={(date) => {
                    if (disablePast && date < today) return true;
                    if (disableFuture && date > today) return true;
                    return false;
                  }}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
            <FieldError>{form.formState.errors[name]?.message as string}</FieldError>
          </FieldContent>
        </Field>
      )}
    />
  );
}

interface FormMultiSelectProps<T extends FieldValues> {
  form: UseFormReturn<T>;
  name: Path<T>;
  label: string;
  options: { value: string; label: string }[];
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
}

export function FormMultiSelect<T extends FieldValues>({
  form,
  name,
  label,
  options,
  placeholder = "Select options",
  searchPlaceholder = "Search...",
  emptyText = "No results",
}: Readonly<FormMultiSelectProps<T>>) {
  const [open, setOpen] = useState(false);

  return (
    <Controller
      control={form.control}
      name={name}
      render={({ field, fieldState }) => {
        const selectedValues = (field.value as string[]) || [];

        const toggleOption = (optionValue: string) => {
          const newValues = selectedValues.includes(optionValue)
            ? selectedValues.filter((v) => v !== optionValue)
            : [...selectedValues, optionValue];
          field.onChange(newValues);
        };

        const removeOption = (optionValue: string) => {
          const newValues = selectedValues.filter((v) => v !== optionValue);
          field.onChange(newValues);
        };

        return (
          <Field>
            <FieldLabel>{label}</FieldLabel>
            <FieldContent>
              <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="h-auto min-h-10 w-full justify-start font-normal"
                    aria-invalid={fieldState.invalid}
                  >
                    <div className="flex w-full flex-wrap gap-1">
                      {selectedValues.length > 0 ? (
                        selectedValues.map((value) => {
                          const option = options.find((o) => o.value === value);
                          return (
                            <Badge key={value} variant="secondary" className="mr-1">
                              {option?.label}
                              <button
                                type="button"
                                className="ring-offset-background focus:ring-ring ml-1 rounded-full outline-none focus:ring-2 focus:ring-offset-2"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  removeOption(value);
                                }}
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </Badge>
                          );
                        })
                      ) : (
                        <span className="text-muted-foreground">{placeholder}</span>
                      )}
                    </div>
                    <ChevronsUpDown className="ml-auto h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0">
                  <Command>
                    <CommandInput placeholder={searchPlaceholder} />
                    <CommandList>
                      <CommandEmpty>{emptyText}</CommandEmpty>
                      <CommandGroup>
                        {options.map((option) => (
                          <CommandItem
                            key={option.value}
                            onSelect={() => toggleOption(option.value)}
                          >
                            <div
                              className={cn(
                                "border-primary mr-2 flex h-4 w-4 items-center justify-center rounded-sm border",
                                selectedValues.includes(option.value)
                                  ? "bg-primary text-primary-foreground"
                                  : "opacity-50 [&_svg]:invisible",
                              )}
                            >
                              <Check className="h-4 w-4" />
                            </div>
                            {option.label}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
              <FieldError>{form.formState.errors[name]?.message as string}</FieldError>
            </FieldContent>
          </Field>
        );
      }}
    />
  );
}
