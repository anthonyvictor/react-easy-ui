import React, {
  useState,
  useEffect,
  forwardRef,
  useRef,
  useImperativeHandle,
  InputHTMLAttributes,
} from "react";

import "./styles.css";

type NumberInputProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "value" | "onChange" | "type" | "min" | "max"
> & {
  value: number;
  setValue: (newValue: number) => void;
  min?: number;
  max?: number;
  decimalPlaces?: number;
  beforeUp?: (newValue: number) => boolean;
  beforeDown?: (newValue: number) => boolean;

  forceMin?: boolean;
  editable?: boolean;
  hideOnMin?: boolean;

  allowVoid?: boolean;
  buttons?: "horizontal" | "vertical" | "hidden";

  showZero?: boolean;
  alwaysShowMinus?: boolean;
};

function numToStr(value: number): string {
  return value.toString();
}

function strToNum(value: string): number {
  let str = value
    // .replace(".", ",")
    .replace(",", ".")
    .replace(/[^0-9\.]/g, "");

  if (str.split("").filter((x) => x === ".").length > 1) {
    str = str.replace(/\./, "");
  }

  return Number(str);
}

export type NumberInputRef = {
  focus: () => void;
  getValue: () => number;
};

export const NumberInput = forwardRef<NumberInputRef, NumberInputProps>(
  (
    {
      value,
      setValue,
      onBlur,
      disabled,
      decimalPlaces = 0,
      showZero = false,
      editable: _editable = false,
      max = 10000000000000,
      min = 0,
      beforeUp = () => true,
      beforeDown = () => true,
      forceMin = false,
      allowVoid = true,
      buttons = "horizontal",
      alwaysShowMinus = false,
      style = {},
      className,
      ...rest
    },
    ref
  ) => {
    const inputRef = useRef<HTMLInputElement>(null);

    const [strValue, setStrValue] = useState<string>(() => numToStr(value));
    const f = (v: number) =>
      decimalPlaces ? v.toFixed(decimalPlaces) : v.toString();

    const canUp = (novoNum: number) =>
      novoNum <= max && novoNum >= min && beforeUp(novoNum);

    const canDown = (novoNum: number) =>
      novoNum <= max && novoNum >= min && beforeDown(novoNum);

    const [upDisabled, setUpDisabled] = useState(false);
    const [downDisabled, setDownDisabled] = useState(false);
    const [isFocused, setIsFocused] = useState(false);
    const [editable, setEditable] = useState(
      buttons === "hidden" ? true : _editable
    );

    useEffect(() => {
      setEditable(buttons === "hidden" ? true : _editable);
    }, [_editable, buttons]);

    useEffect(() => {
      setStrValue(numToStr(value));
    }, [value]);

    useImperativeHandle(ref, () => ({
      focus: () => inputRef.current?.focus(),
      getValue: () => strToNum(strValue),
    }));

    //    useEffect(() => {
    //   if (!isFocused) {
    //     setStrValue(f(value));
    //   }
    // }, [value,  isFocused]); //decimalPlaces,

    useEffect(() => {
      (() => {
        const novoNum = (value ?? 0) + 1;
        setUpDisabled(!canUp(novoNum));
      })();
      (() => {
        const novoNum = (value ?? 0) - 1;
        setDownDisabled(!canDown(novoNum));
      })();
    }, [value]);

    const Bt = ({ t }: { t: "+" | "-" }) => (
      <button
        type={"button"}
        tabIndex={editable ? -1 : undefined}
        style={
          t === "-"
            ? {
                visibility:
                  editable || alwaysShowMinus
                    ? "initial"
                    : (value ?? 0) > min
                    ? "initial"
                    : "hidden",
              }
            : undefined
        }
        disabled={disabled || (t === "+" ? upDisabled : downDisabled)}
        onClick={(e) => {
          e.stopPropagation();

          const novoNum =
            t === "+"
              ? (value ?? 0) + 1 <= max
                ? (value ?? 0) + 1
                : value ?? 0
              : (value ?? 0) - 1 >= (forceMin ? min : 0)
              ? (value ?? 0) - 1
              : forceMin
              ? min
              : 0;

          if (
            (t === "+" && !canUp(novoNum)) ||
            (t === "-" && !canDown(novoNum))
          )
            return;

          setStrValue(f(novoNum));
          setValue(novoNum);
        }}
      >
        {t}
      </button>
    );

    return (
      <div
        style={style}
        className={className}
        // display={display}
      >
        <Bt t="-" />
        {/* <input
          min={numToStr(min ?? null)}
          max={numToStr(max ?? null)}
          onChange={(e) => setStrValue(e.target.value)}
        /> */}

        <input
          {...rest}
          ref={inputRef}
          type={"number"}
          value={strValue}
          disabled={disabled || !editable}
          style={{
            visibility: editable
              ? "initial"
              : value > 0 || showZero
              ? "initial"
              : "hidden",
            ...style,
          }}
          // onFocus={() => setIsFocused(true)}
          onKeyDown={(e) => {
            const allowedKeys = [
              "Backspace",
              "Tab",
              "Delete",
              "ArrowLeft",
              "ArrowRight",
              "ArrowUp",
              "ArrowDown",
              "Enter",
              "ControlKey",
              "AltKey",
              ".",
              ",",
            ];

            if (!/[0-9]/.test(e.key) && !allowedKeys.includes(e.key))
              e.preventDefault();
          }}
          onChange={(e) => {
            const novoNum = strToNum(e.target.value);
            if (
              (novoNum > value && !canUp(novoNum)) ||
              (novoNum < value && !canDown(novoNum))
            )
              return e.preventDefault();

            setStrValue(e.target.value);
            setValue(novoNum);
          }}
          onBlur={(e) => {
            // const newValue = strToNum(strValue);
            // onChange(newValue);
            // setStrValue(numToStr(newValue));
            // onBlur?.(e);

            setIsFocused(false);
            if (!allowVoid) {
              if (value === 0 && strValue.trim() === "") {
                setStrValue("0");
              }
            }
          }}
        />
        <Bt t="+" />
      </div>
    );

    return (
      <input
        {...rest}
        ref={inputRef}
        type="date"
        value={strValue}
        min={numToStr(min ?? null)}
        max={numToStr(max ?? null)}
        onChange={(e) => setStrValue(e.target.value)}
        onBlur={(e) => {
          const newValue = strToNum(strValue);
          setValue(newValue);
          setStrValue(numToStr(newValue));
          onBlur?.(e);
        }}
      />
    );
  }
);

// export const NumberInput = ({
//   value: numValue,
//   setValue: setNumValue,
//   className = "",
//   disabled = false,
//   decimalPlaces = 0,
//   showZero = false,
//   editable = false,
//   max = 10000000000000,
//   min = 0,
//   beforeUp = () => true,
//   beforeDown = () => true,
//   onChange = () => {},
//   forceMin = false,
//   allowVoid = true,
//   style,
//   display = "horizontal",
//   alwaysShowMinus = false,
// }: INumberInput) => {
//   const [strValue, setStrValue] = useState(numValue.toString());

//   return (

//   );
// };

// export const NumberInputStyle = styled.div.attrs(
//   (props: { display: "horizontal" | "vertical" }) => props
// )`
//   display: grid;
//   grid-template-columns: 30px 1fr 30px;
//   align-items: center;
//   border-radius: 5px;
//   overflow: hidden;
//   min-width: 90px;

//   input {
//     font-size: 1rem;
//     border: none;
//     color: #fff;
//     background-color: transparent;
//     text-align: center;
//     min-width: 0;
//     /* flex-grow: 0;
//     flex-shrink: 1; */
//     flex: 1;

//     height: 100%;
//     &:disabled {
//       opacity: 0.5;
//     }
//   }

//   button {
//     background-color: #00000010;
//     background-color: transparent;
//     border: none;
//     font-size: 1.5rem;
//     font-weight: 800;
//     color: #fff;
//     min-width: 0;
//     padding: 5px;

//     &:disabled {
//       opacity: 0.5;
//     }

//     &:nth-of-type(2) {
//       color: ${colors.elements};
//     }
//   }

//   ${(props) =>
//     props.display === "vertical" &&
//     css`
//       display: flex;
//       flex-direction: column-reverse;
//       min-width: 40px;
//       background-color: ${colors.backgroundDark};
//       input {
//         width: 40px;
//         font-size: 0.8rem;
//         padding: 2px;
//       }

//       button {
//         width: 100%;
//         font-size: 0.8rem;
//         padding: 6px 0;
//         cursor: pointer;
//         background-color: #00000010;
//         ${hover} {
//           &:hover {
//           }
//         }
//       }
//     `}
// `;
