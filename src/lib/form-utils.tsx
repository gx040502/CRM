import { Button } from "@/components/ui/button";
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
import { Check, ChevronsUpDown, Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { FieldValues, Path, UseFormReturn, useWatch } from "react-hook-form";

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
        <Input id={name} {...form.register(name)} {...props} />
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
        <Select value={value as string} onValueChange={(val) => form.setValue(name, val as any)}>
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
  options: { value: string; label: string }[];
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
  const value = useWatch({ control: form.control, name }) as string | undefined;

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
                        form.setValue(name, option.value as any);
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
