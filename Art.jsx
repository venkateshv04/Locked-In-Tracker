import React from "react";
export function Brand() {
  return (
    <strong className="brand">
      <svg width="39" height="33" viewBox="0 0 40 32" fill="currentColor">
        <path d="M11 2H21L12 22H23L19 30H0ZM25 2H35L27 19H17ZM31 22H40L36 30H27Z" />
      </svg>
      LOCKED IN
    </strong>
  );
}
export function Fire() {
  return (
    <svg aria-hidden="true" className="fire" viewBox="0 0 400 360">
      <defs>
        <linearGradient id="hot" x2=".25" y2="1">
          <stop stopColor="#ffec8c" />
          <stop offset=".35" stopColor="#ff9c22" />
          <stop offset=".8" stopColor="#ff5014" />
          <stop offset="1" stopColor="#c9290a" />
        </linearGradient>
        <linearGradient id="lit" x2=".1" y2="1">
          <stop stopColor="white" />
          <stop offset=".55" stopColor="#ffed65" />
          <stop offset="1" stopColor="#ff9216" />
        </linearGradient>
        <radialGradient id="glow">
          <stop stopColor="#ff5c00" stopOpacity=".65" />
          <stop offset="1" stopColor="#ff4400" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="200" cy="180" r="180" fill="url(#glow)" />
      {[142, 165].map((r) => (
        <circle
          key={r}
          cx="200"
          cy="185"
          r={r}
          fill="none"
          stroke="#fc772f"
          strokeOpacity=".25"
          strokeDasharray={r === 142 ? "2 6" : "250 30"}
        />
      ))}
      {Array.from({ length: 30 }, (_, i) => (
        <g key={i} transform={"rotate(" + i * 137 + " 200 185)"}>
          <path
            className="spark"
            style={{ animationDelay: -i * 0.23 + "s" }}
            transform={
              "translate(200 " +
              (15 + ((i * 43) % 58)) +
              ") scale(" +
              (0.25 + (i % 5) / 4) +
              ")"
            }
            fill={i % 3 ? "#ff7824" : "#fff6ab"}
            d="M0 -10Q1 0 7 1Q0 2 0 12Q-1 1 -7 1Q0 0 0 -10"
          />
        </g>
      ))}
      <g className="float">
        <path
          fill="url(#hot)"
          stroke="#ffb334"
          strokeWidth="3"
          d="M219 24C169 52 128 114 146 177Q117 165 110 124C36 231 102 321 197 321C297 321 352 221 276 119Q279 160 251 172C266 99 202 96 219 24"
        />
        <path
          fill="#ffef9c"
          d="M203 46Q142 99 154 164Q157 97 203 46M106 148Q66 217 110 267Q84 217 106 148"
        />
        <path
          fill="#ff7416"
          d="M196 315C109 310 88 232 115 191Q137 219 161 207C184 186 157 147 201 106Q190 148 227 182T284 189C320 247 258 322 196 315"
        />
        <path
          fill="url(#lit)"
          d="M195 315C139 310 117 260 140 221Q147 246 166 242C193 219 173 197 203 158Q202 186 227 209Q242 223 238 248Q255 242 261 218C292 270 246 320 195 315"
        />
        <path
          fill="#fffaad"
          d="M163 301Q198 322 236 299Q215 291 203 243Q192 291 163 301"
        />
      </g>
    </svg>
  );
}
