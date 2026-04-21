import React, {
  useState,
  useEffect,
  forwardRef,
  useRef,
  useImperativeHandle,
  InputHTMLAttributes,
} from "react";

type DateInputProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "value" | "onChange" | "type" | "min" | "max"
> & {
  value: Date | null;
  onChange: (newDate: Date | null) => void;
  min?: Date | null;
  max?: Date | null;
};

function dateToStr(date: Date | null): string {
  if (!date || isNaN(date.getTime())) return "";
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().split("T")[0];
}

function strToDate(value: string): Date | null {
  if (!value) return null;
  const [year, month, day] = value.split("-").map(Number);
  const d = new Date(year, month - 1, day);
  return isNaN(d.getTime()) ? null : d;
}

export type DateInputRef = {
  focus: () => void;
  getValue: () => Date | null;
};

export const DateInput = forwardRef<DateInputRef, DateInputProps>(
  ({ value, onChange, onBlur, min, max, ...rest }, ref) => {
    const inputRef = useRef<HTMLInputElement>(null);

    const [strValue, setStrValue] = useState<string>(() => dateToStr(value));

    useEffect(() => {
      setStrValue(dateToStr(value));
    }, [value]);

    useImperativeHandle(ref, () => ({
      focus: () => inputRef.current?.focus(),
      getValue: () => strToDate(strValue),
    }));

    return (
      <input
        {...rest}
        ref={inputRef}
        type="date"
        value={strValue}
        min={dateToStr(min ?? null)}
        max={dateToStr(max ?? null)}
        onChange={(e) => setStrValue(e.target.value)}
        onBlur={(e) => {
          const newDate = strToDate(strValue);
          onChange(newDate);
          setStrValue(dateToStr(newDate));
          onBlur?.(e);
        }}
      />
    );
  }
);
