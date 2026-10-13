type Props = {
  current: 1 | 2;
};

const STEPS = [
  { n: 1 as const, label: "Registration", hint: "Create an account" },
  { n: 2 as const, label: "Subscription", hint: "Choose a paid plan" },
];

export function AccessSteps({ current }: Props) {
  return (
    <ol className="steps" aria-label="Access layers">
      {STEPS.map((step) => {
        const done = current > step.n;
        const active = current === step.n;
        return (
          <li
            key={step.n}
            className={`steps__item ${active ? "steps__item--active" : ""} ${done ? "steps__item--done" : ""}`}
          >
            <span className="steps__n">{done ? "✓" : step.n}</span>
            <span>
              <strong>Layer {step.n} · {step.label}</strong>
              <em>{step.hint}</em>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
