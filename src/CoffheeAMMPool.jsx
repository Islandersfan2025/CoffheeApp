
import React, { useState } from "react";

/**
 * Coffhee is a Uniswap v4 AMM,
 * not a limit-order-book exchange.
 *
 * This panel visualizes the AMM concept and
 * existing demo position metadata.
 *
 * Never interpret the illustrative curve
 * as a swap quote, live pool reserves,
 * executable liquidity, or the private
 * inventory of an encrypted pool.
 */

export default function CoffheeAMMPool({
  pool,
  network,
  isPlanActive = true,
}) {
  const [view, setView] = useState("curve");

  const exposure = Number(
    String(
      pool?.exposure || "0"
    ).replace(/[^0-9.]/g, "")
  );

  const target = Number(
    String(
      pool?.target || "0"
    ).replace(/[^0-9.]/g, "")
  );

  const progress =
    target > 0
      ? Math.min(
          100,
          Math.max(
            0,
            (exposure / target) * 100
          )
        )
      : 0;

  return (
    <div className="cof-amm">
      <header className="cof-amm-header">
        <div>
          <strong>
            AMM Pool
          </strong>

          <small>
            Confidential liquidity
          </small>
        </div>

        <span className="cof-amm-protocol">
          Uniswap v4
        </span>
      </header>

      <div className="cof-amm-ident">
        <span className="cof-amm-eyebrow">
          Selected pool
        </span>

        <strong>
          {pool?.pair || "Select Pool"}
        </strong>

        <small>
          {pool?.poolType ||
            "Confidential Pool"}
        </small>
      </div>

      <div
        className="cof-amm-tabbar"
        role="group"
        aria-label="Pool analytics view"
      >
        <button
          type="button"
          className={
            view === "curve"
              ? "selected"
              : ""
          }
          aria-pressed={
            view === "curve"
          }
          onClick={() =>
            setView("curve")
          }
        >
          AMM Curve
        </button>

        <button
          type="button"
          className={
            view === "allocation"
              ? "selected"
              : ""
          }
          aria-pressed={
            view === "allocation"
          }
          onClick={() =>
            setView("allocation")
          }
        >
          Allocation
        </button>
      </div>

      {view === "curve" ? (
        <div className="cof-amm-visual">
          <div className="cof-amm-chart-title">
            <span>
              Relative price impact
            </span>

            <small>
              Conceptual model
            </small>
          </div>

          <svg
            viewBox="0 0 228 154"
            preserveAspectRatio="xMidYMid meet"
            role="img"
            aria-label="Illustrative AMM price impact rises with trade size; not a live swap quote"
          >
            <defs>
              <linearGradient
                id="cof-amm-curve-fill"
                x1="0"
                x2="0"
                y1="0"
                y2="1"
              >
                <stop
                  offset="0"
                  stopColor="#a3e635"
                  stopOpacity=".24"
                />

                <stop
                  offset="1"
                  stopColor="#a3e635"
                  stopOpacity="0"
                />
              </linearGradient>
            </defs>

            {[
              30,
              61,
              92,
              123,
            ].map((y) => (
              <line
                key={`h${y}`}
                x1="12"
                y1={y}
                x2="218"
                y2={y}
                stroke="#2a2a2a"
                strokeWidth=".8"
              />
            ))}

            {[
              12,
              63,
              114,
              165,
              218,
            ].map((x) => (
              <line
                key={`v${x}`}
                x1={x}
                y1="17"
                x2={x}
                y2="132"
                stroke="#212121"
                strokeWidth=".8"
              />
            ))}

            <path
              d="
                M 12 125
                C 57 124 89 120 119 108
                C 148 96 180 72 218 22
                L 218 132
                L 12 132
                Z
              "
              fill="url(#cof-amm-curve-fill)"
            />

            <path
              d="
                M 12 125
                C 57 124 89 120 119 108
                C 148 96 180 72 218 22
              "
              fill="none"
              stroke="#a3e635"
              strokeWidth="2.5"
              strokeLinecap="round"
            />

            <circle
              cx="119"
              cy="108"
              r="3.8"
              fill="#a3e635"
              stroke="#111"
              strokeWidth="2"
            />

            <text
              x="12"
              y="146"
              fill="#777"
              fontSize="9"
            >
              Smaller trade
            </text>

            <text
              x="153"
              y="146"
              fill="#777"
              fontSize="9"
            >
              Larger trade
            </text>

            <text
              x="15"
              y="12"
              fill="#888"
              fontSize="9"
            >
              Higher impact ↑
            </text>
          </svg>

          <div className="cof-amm-caption">
            Illustrative AMM behavior only ·
            no executable quotes
          </div>
        </div>
      ) : (
        <div className="cof-amm-visual cof-amm-allocation">
          <div className="cof-amm-chart-title">
            <span>
              Encrypted allocation
            </span>

            <small>
              Demo position
            </small>
          </div>

          <div className="cof-amm-alloc-labels">
            <span>
              Exposure
            </span>

            <strong>
              {pool?.exposure || "—"}
            </strong>
          </div>

          <div
            className="cof-amm-progress"
            role="meter"
            aria-label="Current exposure relative to target"
            aria-valuenow={
              Math.round(progress)
            }
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <span
              style={{
                width: `${progress}%`,
              }}
            />
          </div>

          <div className="cof-amm-alloc-labels">
            <span>
              Target
            </span>

            <strong>
              {pool?.target || "—"}
            </strong>
          </div>

          <p>
            Demo allocation from the
            existing position data.
            Actual encrypted pool reserves
            are not exposed.
          </p>
        </div>
      )}

      <div className="cof-amm-stats">
        <div>
          <span>
            Calculated Drift
          </span>

          <strong className="cof-amm-negative">
            {pool?.drift || "—"}
          </strong>
        </div>

        <div>
          <span>
            Last Rebalance Delta
          </span>

          <strong className="cof-amm-positive">
            {pool?.lastDelta || "—"}
          </strong>
        </div>

        <div className="cof-amm-stats-wide">
          <span>
            Strategy Status
          </span>

          <strong
            className={
              isPlanActive
                ? "cof-amm-positive"
                : "cof-amm-negative"
            }
          >
            {isPlanActive
              ? (
                  pool?.status ||
                  "Active Tracking"
                )
              : "Deactivated Plan"}
          </strong>
        </div>
      </div>

      <div className="cof-amm-route">
        <span className="cof-amm-eyebrow">
          AMM execution path
        </span>

        <div className="cof-amm-flow">
          <span>
            PoolManager
          </span>

          <b>›</b>

          <span>
            Schrödinger Hook
          </span>
        </div>

        <div className="cof-amm-route-row">
          <span>
            Privacy
          </span>

          <strong>
            {network?.privacyProvider ||
              "Fhenix CoFHE"}
          </strong>
        </div>

        <div className="cof-amm-route-row">
          <span>
            Network
          </span>

          <strong>
            {network?.shortName ||
              "Sepolia"}
          </strong>
        </div>
      </div>

      <p className="cof-amm-privacy">
        🔒 Private pool reserves and
        strategy details remain encrypted.
        Displayed position values are
        existing demo data.
      </p>
    </div>
  );
}
