const React = require("react");
const { withFallback } = require("./stub.cjs");

const MONTHS = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const WEEK = ["D", "S", "T", "Q", "Q", "S", "S"];
const font = (weight) => `"DMSans_${weight}", sans-serif`;
const row = { display: "flex", alignItems: "center", justifyContent: "space-between" };

function Chevron({ flip, color }) {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" style={{ transform: flip ? "scaleX(-1)" : undefined }}>
      <path d="M5 2l5 5-5 5" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function DateTimePicker({ value, maximumDate, accentColor = "#7c3aed", style, onChange }) {
  const picked = value ?? new Date();
  const year = picked.getFullYear();
  const month = picked.getMonth();
  const first = new Date(year, month, 1).getDay();
  const count = new Date(year, month + 1, 0).getDate();
  const cells = [...Array(first).fill(null), ...Array.from({ length: count }, (_, index) => index + 1)];
  const flat = { ...(Array.isArray(style) ? Object.assign({}, ...style) : style) };
  return (
    <div className="rn-view" style={{ ...flat, fontFamily: font("400Regular"), color: "#17151E", flexShrink: 0, boxSizing: "border-box" }}>
      <div style={{ ...row, padding: "6px 12px 14px" }}>
        <div style={{ ...row, gap: 6, fontFamily: font("500Medium"), fontSize: 17 }}>
          <span>{`${MONTHS[month]} de ${year}`}</span>
          <Chevron color={accentColor} />
        </div>
        <div style={{ ...row, gap: 28 }}>
          <Chevron flip color={accentColor} />
          <Chevron color={accentColor} />
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", rowGap: 6, textAlign: "center" }}>
        {WEEK.map((label, index) => (
          <div key={index} style={{ fontFamily: font("500Medium"), fontSize: 13, color: "#8a8794", paddingBottom: 6 }}>
            {label}
          </div>
        ))}
        {cells.map((day, index) => {
          if (!day) return <div key={index} />;
          const date = new Date(year, month, day, 12);
          const selected = day === picked.getDate();
          const disabled = maximumDate && date > maximumDate;
          return (
            <div key={index} style={{ display: "flex", justifyContent: "center" }}>
              <div
                onClick={() => !disabled && onChange?.({ type: "set" }, date)}
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 21,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 20,
                  fontFamily: font(selected ? "500Medium" : "400Regular"),
                  background: selected ? accentColor : "transparent",
                  color: selected ? "#fff" : disabled ? "#c9c6d1" : "#17151E",
                }}
              >
                {day}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

module.exports = withFallback({ default: DateTimePicker, DateTimePickerAndroid: { open: () => {}, dismiss: () => {} } });
