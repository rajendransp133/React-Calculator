import "./App.css";

import { useState } from "react";

const App = () => {
  const [input, setInput] = useState("");
  const [result, setResult] = useState("");
  const [angleMode, setAngleMode] = useState<"deg" | "rad">("deg");

  const evaluateExpression = (expression: string) => {
    try {
      const openParens = (expression.match(/\(/g) || []).length;
      const closeParens = (expression.match(/\)/g) || []).length;
      if (openParens !== closeParens) {
        return "Syntax Error";
      }

      let sanitizedExpression = expression;

      // Handle trigonometric functions with degree/radian conversion
      if (angleMode === "deg") {
        sanitizedExpression = sanitizedExpression
          .replace(/sin\(/g, "Math.sin((Math.PI/180)*")
          .replace(/cos\(/g, "Math.cos((Math.PI/180)*")
          .replace(/tan\(/g, "Math.tan((Math.PI/180)*");
      } else {
        sanitizedExpression = sanitizedExpression
          .replace(/sin\(/g, "Math.sin(")
          .replace(/cos\(/g, "Math.cos(")
          .replace(/tan\(/g, "Math.tan(");
      }

      sanitizedExpression = sanitizedExpression
        .replace(/√\(/g, "Math.sqrt(")
        .replace(/log\(/g, "Math.log10(")
        .replace(/ln\(/g, "Math.log(")
        .replace(/Math\.eˣ\(/g, "Math.exp(")
        .replace(/\^/g, "**")
        .replace(/π/g, "Math.PI")
        .replace(/\be\b/g, "Math.E")
        .replace(/(\d+)%/g, "($1/100)");

      const calculatedResult = eval(sanitizedExpression);

      if (typeof calculatedResult === "number" && !isFinite(calculatedResult)) {
        return "Error";
      }

      if (
        typeof calculatedResult === "number" &&
        calculatedResult !== undefined
      ) {
        return Number(calculatedResult.toPrecision(12)).toString();
      }

      return calculatedResult.toString();
    } catch (error) {
      return "Error";
    }
  };

  const handleClick = (value: string) => {
    const operators = ["+", "-", "*", "/", "^", "%"];
    const functionsWithBrackets = ["sin", "cos", "tan", "√", "log", "ln"];
    const constants = ["π", "e"];
    const lastChar = input.slice(-1);

    if (result === "Error" || result === "Syntax Error") {
      if (value !== "C" && value !== "DEL") {
        if (functionsWithBrackets.includes(value)) {
          setInput(value + "(");
        } else if (value === "^") {
          setInput("^(");
        } else {
          setInput(value);
        }
        setResult("");
        return;
      }
    }

    // Handle operator logic to prevent consecutive operators
    if (operators.includes(value) && operators.includes(lastChar)) {
      return;
    }

    if (value === "=") {
      if (input.trim() === "") {
        setResult("0");
        setInput("0");
        return;
      }

      let expressionToEvaluate = input;
      const openBrackets = (input.match(/\(/g) || []).length;
      const closeBrackets = (input.match(/\)/g) || []).length;
      const missingCloseBrackets = openBrackets - closeBrackets;

      if (missingCloseBrackets > 0) {
        expressionToEvaluate = input + ")".repeat(missingCloseBrackets);
        setInput(expressionToEvaluate);
      }

      const calculatedResult = evaluateExpression(expressionToEvaluate);
      setResult(calculatedResult);
      if (calculatedResult !== "Error" && calculatedResult !== "Syntax Error") {
        setInput(calculatedResult);
      }
    } else if (value === "C") {
      setInput("");
      setResult("");
    } else if (value === "DEL" || value === "</") {
      setInput(input.slice(0, -1));
      setResult("");
    } else if (functionsWithBrackets.includes(value)) {
      let newInput = input;
      if (
        lastChar &&
        (/[\d\)PIe]/.test(lastChar) ||
          constants.includes(input.slice(-2)) ||
          lastChar === "E")
      ) {
        newInput += "*";
      }
      setInput(newInput + value + "(");
    } else if (value === "^") {
      let newInput = input + "^";
      setInput(newInput);
    } else if (value === "eˣ") {
      let newInput = input;
      if (
        lastChar &&
        (/[\d\)PIe]/.test(lastChar) ||
          constants.includes(input.slice(-2)) ||
          lastChar === "E")
      ) {
        newInput += "*";
      }
      setInput(newInput + "Math.exp(");
    } else if (value === "1/x") {
      let newInput = input;
      if (
        lastChar &&
        (/[\d\)PIe]/.test(lastChar) ||
          constants.includes(input.slice(-2)) ||
          lastChar === "E")
      ) {
        newInput += "*";
      }
      setInput(newInput + "(1/(");
    } else if (constants.includes(value)) {
      let newInput = input;
      if (lastChar && /[\d\)]/.test(lastChar)) {
        newInput += "*";
      }
      setInput(newInput + value);
    } else if (value === ")") {
      const openBrackets = (input.match(/\(/g) || []).length;
      const closeBrackets = (input.match(/\)/g) || []).length;
      if (openBrackets > closeBrackets) {
        setInput(input + value);
      }
    } else {
      let newInput = input;

      if (
        /\d/.test(value) &&
        (constants.includes(input.slice(-2)) ||
          lastChar === ")" ||
          lastChar === "E")
      ) {
        newInput += "*";
      }

      setInput(newInput + value);
    }
  };

  const scientificButtons = [
    { label: "sin", span: 1 },
    { label: "cos", span: 1 },
    { label: "tan", span: 1 },
    { label: "√", span: 1 },
    { label: "log", span: 1 },
    { label: "ln", span: 1 },
    { label: "π", span: 1 },
    { label: "e", span: 1 },
    { label: "(", span: 1 },
    { label: ")", span: 1 },
    { label: "^", span: 1 },
    { label: "eˣ", span: 1 },
  ];

  const mainButtons = [
    { label: "7", span: 1, type: "number" },
    { label: "8", span: 1, type: "number" },
    { label: "9", span: 1, type: "number" },
    { label: "/", span: 1, type: "operator" },
    { label: "C", span: 1, type: "clear" },

    { label: "4", span: 1, type: "number" },
    { label: "5", span: 1, type: "number" },
    { label: "6", span: 1, type: "number" },
    { label: "*", span: 1, type: "operator" },
    { label: "DEL", span: 1, type: "clear" },

    { label: "1", span: 1, type: "number" },
    { label: "2", span: 1, type: "number" },
    { label: "3", span: 1, type: "number" },
    { label: "-", span: 1, type: "operator" },
    { label: "%", span: 1, type: "operator" },

    { label: "0", span: 2, type: "number" },
    { label: ".", span: 1, type: "number" },
    { label: "+", span: 1, type: "operator" },
    { label: "=", span: 1, type: "equals" },
  ];

  return (
    <div className="bg-[#dadada] p-6 rounded-3xl shadow-2xl w-full max-w-md border border-[#8C8C8C]">
      <div className="mb-6 bg-white p-4 rounded-2xl border-2 border-gray-600 shadow-inner ">
        <div
          className="text-sm mb-2 font-mono break-all min-h-[30] "
          style={{ color: "#8c8c8c" }}
        >
          {input || "Enter expression..."}
        </div>
        <div className="text-3xl font-bold text-black font-mono text-right overflow-hidden">
          {result || "0"}
        </div>
        {input && (
          <div className="text-xs mt-2 text-right" style={{ color: "#263eac" }}>
            {(() => {
              const openBrackets = (input.match(/\(/g) || []).length;
              const closeBrackets = (input.match(/\)/g) || []).length;
              const unmatched = openBrackets - closeBrackets;
              return unmatched > 0
                ? `${unmatched} bracket${unmatched > 1 ? "s" : ""} open`
                : "";
            })()}
          </div>
        )}
      </div>

      {/* Angle Mode Toggle */}
      <div className="mb-2 flex justify-end gap-4">
        <label className="flex items-center cursor-pointer">
          <input
            type="radio"
            name="angleMode"
            value="deg"
            checked={angleMode === "deg"}
            onChange={(e) => setAngleMode(e.target.value as "deg" | "rad")}
            className="mr-1"
          />
          <span className="font-bold text-sm text-[#8c8c8c]">DEG</span>
        </label>
        <label className="flex items-center cursor-pointer">
          <input
            type="radio"
            name="angleMode"
            value="rad"
            checked={angleMode === "rad"}
            onChange={(e) => setAngleMode(e.target.value as "deg" | "rad")}
            className="mr-1"
          />
          <span className="font-bold text-sm text-[#8c8c8c]">RAD</span>
        </label>
      </div>

      <div className="mb-2">
        <div className="grid grid-cols-6 gap-2">
          {scientificButtons.map((btn, index) => (
            <button
              key={`sci-${index}`}
              onClick={() => handleClick(btn.label)}
              className="p-2 rounded-xl font-bold text-sm transition-all duration-200 transform hover:scale-105 active:scale-95 border-2 border-gray-500 text-black hover:bg-gray-700 hover:border-gray-400 shadow-lg"
              style={{ backgroundColor: "#f1f1f0" }}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>
      <div>
        <div className="grid grid-cols-5 gap-3">
          {mainButtons.map((btn, index) => {
            let buttonClasses =
              "p-2 rounded-xl font-bold text-lg transition-all duration-200 transform hover:scale-105 active:scale-95 border-2 text-black shadow-lg";
            let buttonStyle = {};

            if (btn.span === 2) {
              buttonClasses += " col-span-2";
            }

            if (btn.type === "clear") {
              buttonStyle = { backgroundColor: "#ef4444" };
              buttonClasses +=
                " border-gray-400 hover:bg-gray-600 hover:border-gray-300";
            } else if (btn.type === "operator") {
              buttonStyle = { backgroundColor: "#f1f1f0" };
              buttonClasses +=
                " border-gray-400 hover:bg-gray-600 hover:border-gray-300";
            } else if (btn.type === "equals") {
              buttonStyle = { backgroundColor: "#22c55e" };
              buttonClasses +=
                " border-gray-400 hover:bg-gray-600 hover:border-gray-300";
            } else if (btn.type === "function") {
              buttonStyle = { backgroundColor: "#f1f1f0" };
              buttonClasses +=
                " border-gray-400 hover:bg-gray-600 hover:border-gray-300";
            } else {
              buttonStyle = { backgroundColor: "#f1f1f0" };
              buttonClasses +=
                " border-gray-400 hover:bg-gray-600 hover:border-gray-300";
            }

            return (
              <button
                key={`main-${index}`}
                onClick={() => handleClick(btn.label)}
                className={buttonClasses}
                style={buttonStyle}
              >
                {btn.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default App;
