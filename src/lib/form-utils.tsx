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
import { CalendarIcon, Check, ChevronsUpDown, Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { FieldValues, Path, PathValue, UseFormReturn, useWatch } from "react-hook-form";

interface FormInputProps<T extends FieldValues> {
  form: UseFormReturn<T>;
  name: Path<T>;
  label: string;
  props?: React.InputHTMLAttributes<HTMLInputElement>;
}

export function FormInput<T extends FieldValues>({
  form,
  name,
  label,
  props,
}: Readonly<FormInputProps<T>>) {
  return (
    <Field>
      <FieldLabel htmlFor={name}>{label}</FieldLabel>
      <FieldContent>
        <Input
          id={name}
          {...form.register(name, {
            valueAsNumber: props?.type === "number",
          })}
          {...props}
        />
        <FieldError>{form.formState.errors[name]?.message as string}</FieldError>
      </FieldContent>
    </Field>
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
    <Field>
      <FieldLabel htmlFor={name}>{label}</FieldLabel>
      <FieldContent>
        <div className="relative">
          <Input
            id={name}
            type={showPassword ? "text" : "password"}
            {...form.register(name)}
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
    <Field>
      <FieldLabel htmlFor={name}>{label}</FieldLabel>
      <FieldContent>
        <Textarea id={name} {...form.register(name)} {...props} />
        <FieldError>{form.formState.errors[name]?.message as string}</FieldError>
      </FieldContent>
    </Field>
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

  const value = useWatch({ control: form.control, name });

  return (
    <Field>
      <FieldLabel htmlFor={name}>{label}</FieldLabel>
      <FieldContent>
        <Select
          value={value as string}
          onValueChange={(val) => form.setValue(name, val as PathValue<T, typeof name>)}
        >
          <SelectTrigger id={name} className="w-full">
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
  );
}

interface FormComboboxProps<T extends FieldValues> {
  form: UseFormReturn<T>;
  name: Path<T>;
  label: string;
  options: { value: number; label: string }[];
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
  const value = useWatch({ control: form.control, name }) as number | undefined;

  return (
    <Field>
      <FieldLabel>{label}</FieldLabel>
      <FieldContent>
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button variant="outline" className="w-full justify-between font-normal">
              {value ? options.find((c) => c.value === value)?.label : placeholder}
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
                        form.setValue(name, option.value as PathValue<T, typeof name>);
                        setOpen(false);
                      }}
                    >
                      {option.label}
                      {value === option.value && <Check className="ml-auto h-4 w-4" />}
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
  const value = useWatch({ control: form.control, name }) as Date | undefined;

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
    <Field>
      <FieldLabel>{label}</FieldLabel>
      <FieldContent>
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                "w-full justify-start text-left font-normal",
                !value && "text-muted-foreground",
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {value ? formatDate(value) : placeholder}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={value}
              onSelect={(date) => {
                form.setValue(name, date as PathValue<T, typeof name>);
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
  );
}
