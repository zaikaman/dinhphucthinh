"use client";

import { type ReactNode, useState } from "react";
import { FiSliders } from "react-icons/fi";
import styles from "./Projects.module.scss";

type Scenario = { title: string; hint: string; steps: [string, string, string][] };

const examples: Record<string, Scenario> = {
  Narrato: {
    title: "One fox, three scenes",
    hint: "Turn the page to see how each illustration prompt reuses the character guide.",
    steps: [
      [
        "Page 1",
        "A red fox in a blue scarf",
        "At dawn, Pip found a paper plane caught in the reeds.",
      ],
      [
        "Page 2",
        "A red fox in a blue scarf",
        "High above the river, Pip unfolded the plane and found a map.",
      ],
      [
        "Page 3",
        "A red fox in a blue scarf",
        "By moonlight, Pip reached the tiny airfield marked with a star.",
      ],
    ],
  },
  "VibeLaunch AI": {
    title: "Where does one link lead?",
    hint: "Open the same launch link on three different devices.",
    steps: [
      [
        "iOS",
        "App Store",
        "The link opens the iOS listing. For a beta release it can go to TestFlight instead.",
      ],
      [
        "Android",
        "Google Play",
        "Campaign and referral details travel with the link so the app can read them after installation.",
      ],
      [
        "Desktop",
        "Landing page",
        "A visitor can browse screenshots, choose a store or scan a QR code to continue on their phone.",
      ],
    ],
  },
  CodeForgeAI: {
    title: "Who takes the request?",
    hint: "Pick a task to see how the orchestrator assigns work.",
    steps: [
      [
        "Build a form",
        "Coding agent → Testing agent",
        "Generate the fields and validation logic, then test empty and invalid submissions.",
      ],
      [
        "Review a change",
        "Quality agents",
        "Check the proposed edits for security issues, performance problems and bugs.",
      ],
      [
        "Open a PR",
        "GitHub agent",
        "Collect the changes and prepare a pull request for the developer to review.",
      ],
    ],
  },
  ChronicleAI: {
    title: "Would the treasury proceed?",
    hint: "Test two sample checks with a slippage tolerance of 0.5%.",
    steps: [
      [
        "Listed · 0.2%",
        "Pass both checks",
        "The contract is on the approved list and the expected slippage is within tolerance.",
      ],
      [
        "Listed · 0.8%",
        "Hold for slippage",
        "The destination is approved but the price could move too far.",
      ],
      [
        "Unlisted · 0.1%",
        "Block the contract",
        "A low price impact cannot override the contract allowlist.",
      ],
    ],
  },
  ClashX: {
    title: "Connect the strategy",
    hint: "Start with a price trigger. Choose which nodes to connect before validation.",
    steps: [
      [
        "Action only",
        "Missing risk settings",
        "The trigger can place an order, but the bot has no defined risk limits.",
      ],
      [
        "Limits only",
        "Missing action",
        "The graph defines limits but has no path from a signal to an order.",
      ],
      ["Both", "Ready to backtest", "The trigger connects to an action with risk limits in place."],
    ],
  },
  RogueAgent: {
    title: "Which alert goes out?",
    hint: "Imagine the scanner has a long bias and just published an ETH alert.",
    steps: [
      [
        "ETH long",
        "Suppress the repeat",
        "A matching alert was just sent. The recency filter catches the duplicate.",
      ],
      [
        "BTC short",
        "Skip this direction",
        "The candidate runs against the scanner’s current market bias.",
      ],
      [
        "BTC long",
        "Continue to scoring",
        "A new candidate matches the bias. It still needs to meet confidence and confluence thresholds.",
      ],
    ],
  },
};

function Demo({ title, hint, children }: { title: string; hint: string; children: ReactNode }) {
  return (
    <aside aria-label="Interactive example" className={styles.demo}>
      <span>
        <FiSliders aria-hidden /> Interactive example
      </span>
      <h3>{title}</h3>
      <p>{hint}</p>
      {children}
    </aside>
  );
}

function Result({ title, detail }: { title: string; detail: string }) {
  return (
    <output>
      <strong>{title}</strong>
      {detail}
    </output>
  );
}

function Limits() {
  const [trade, setTrade] = useState(250);
  const [used, setUsed] = useState(4600);
  const single = trade > 500;
  const daily = used + trade > 5000;
  return (
    <Demo
      title="Test the spending limits"
      hint="This sample account allows 500 tUSDC per trade and 5,000 tUSDC over 24 hours."
    >
      <label>
        New trade <b>{trade} tUSDC</b>
        <input
          type="range"
          min={50}
          max={800}
          step={50}
          value={trade}
          onChange={(e) => setTrade(e.target.valueAsNumber)}
        />
      </label>
      <label>
        Prior 24 hours <b>{used.toLocaleString("en-US")} tUSDC</b>
        <input
          type="range"
          min={0}
          max={5000}
          step={100}
          value={used}
          onChange={(e) => setUsed(e.target.valueAsNumber)}
        />
      </label>
      <Result
        title={single || daily ? "Trade blocked" : "Within both limits"}
        detail={
          single
            ? "This order exceeds the single trade limit."
            : daily
              ? "This trade would push the account over its rolling limit."
              : `${(5000 - trade - used).toLocaleString("en-US")} tUSDC would remain for further trades.`
        }
      />
    </Demo>
  );
}

function Score() {
  const [values, setValues] = useState([80, 50, 20]);
  const weights = [50, 30, 20];
  const score = values.reduce((sum, value, i) => sum + (value * weights[i]) / 100, 0);
  return (
    <Demo
      title="Score a sample clause"
      hint="Adjust each rating to see how its weight affects the total."
    >
      {["Severity", "Ambiguity", "Compliance"].map((label, i) => (
        <label key={label}>
          {label} ({weights[i]}%) <b>{values[i]}</b>
          <input
            type="range"
            min={0}
            max={100}
            step={5}
            value={values[i]}
            onChange={(e) =>
              setValues(values.map((v, j) => (j === i ? e.target.valueAsNumber : v)))
            }
          />
        </label>
      ))}
      <Result
        title={`${score} / 100`}
        detail={`Weighted contributions of ${values.map((v, i) => (v * weights[i]) / 100).join(" + ")} points.`}
      />
    </Demo>
  );
}

function Match() {
  const [move, setMove] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  return (
    <Demo
      title="Resolve a turn"
      hint="The other player picked Strike. Choose your move, then simulate the network confirmation."
    >
      <div>
        {["Strike", "Guard"].map((choice) => (
          <button
            type="button"
            key={choice}
            aria-pressed={move === choice}
            disabled={confirmed}
            onClick={() => setMove(choice)}
          >
            {choice}
          </button>
        ))}
        <button
          type="button"
          disabled={!move}
          onClick={() => {
            if (confirmed) setMove("");
            setConfirmed(!confirmed);
          }}
        >
          {confirmed ? "New turn" : "Confirm move"}
        </button>
      </div>
      <Result
        title={confirmed ? "Confirmed" : move ? "Pending confirmation" : "Waiting for your move"}
        detail={
          confirmed
            ? move === "Strike"
              ? "Both players see the two strikes land."
              : "Both players see the strike hit your guard."
            : "Both players still see the original health totals."
        }
      />
    </Demo>
  );
}

export function Example({ project }: { project: string }) {
  const [selected, setSelected] = useState(0);
  if (project === "DreamPulse") return <Limits />;
  if (project === "LegalEagle") return <Score />;
  if (project === "KaspaClash") return <Match />;
  const scenario = examples[project];
  if (!scenario) return null;
  const { title, hint, steps } = scenario;
  const [, result, detail] = steps[selected];
  return (
    <Demo title={title} hint={hint}>
      <div>
        {steps.map(([choice], i) => (
          <button
            type="button"
            key={choice}
            aria-pressed={selected === i}
            onClick={() => setSelected(i)}
          >
            {choice}
          </button>
        ))}
      </div>
      <Result title={result} detail={detail} />
    </Demo>
  );
}
