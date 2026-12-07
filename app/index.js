import React from "react";

import Layout from "../src";

// A page to look at the frame with: open it with ?show=<name>, at any size and either way up.
//   welcome   a screen with nothing to answer
//   question  a question with a field and two buttons (the default)
//   choice    a question answered by picking
//   long      more text than fits: the screen scrolls
//   busy      something is going on
//   steps     how far, as a number, changed by the buttons through the form object
//   lines     a field with lines: Enter is a new line, Ctrl or Cmd with Enter sends
//   way       questions in a row with a way back and how far: the answers come back,
//             and a screen the person came back to arrives from above. How far is shown as
//             &kind=bar|steps|dots|count|ring, among &of=<number> questions (5)
//   far       every way of showing how far, side by side, moved by two buttons

const shows = {
  welcome: () => (
    <Layout
      title="Tell us about your visit"
      description="Five short questions. It takes about a minute, and nothing is kept with your name."
      controls={[{ title: "Start" }]}
    />
  ),

  question: () => {
    const [value, setValue] = React.useState("");
    const [sent, setSent] = React.useState(null);
    return (
      <Layout
        title={sent === null ? "What should we call you?" : `Hello, ${sent}!`}
        description="Your first name is enough. Send it empty to see what a required answer says."
        answer={{ value, required: true }}
        actionAnswer={setSent}
        controls={[{ title: "OK" }, { title: "Back" }]}
      >
        <input className="asya-field" placeholder="Type your answer here" autoComplete="given-name"
          value={value} onChange={(event) => setValue(event.target.value)} />
      </Layout>
    );
  },

  choice: () => {
    const [value, setValue] = React.useState(null);
    const options = ["A friend told me", "I searched for it", "I saw it in a shop", "Something else"];
    return (
      <Layout
        title="How did you hear about us?"
        progress={0.4}
        answer={{ value, required: true, hint: false }}
        controls={[{ title: "Next" }, { title: "Skip", variant: "text" }]}
      >
        <div className="asya-options" role="radiogroup">
          {options.map((text, index) => (
            <button key={text} type="button" role="radio" className="asya-option"
              aria-checked={value === text} onClick={() => setValue(text)}>
              <span className="asya-key">{String.fromCharCode(65 + index)}</span>
              {text}
            </button>
          ))}
        </div>
      </Layout>
    );
  },

  lines: () => {
    const [value, setValue] = React.useState("");
    return (
      <Layout
        title="What could we do better?"
        description="As much or as little as you like."
        answer={{ value, multiline: true }}
      >
        <label className="asya-label" htmlFor="more">Your words</label>
        <textarea id="more" className="asya-field" placeholder="Type here" value={value}
          onChange={(event) => setValue(event.target.value)} />
      </Layout>
    );
  },

  long: () => (
    <Layout
      title="Before you go on, please read how we use what you tell us in this form"
      description={"We ask for your name so that we can answer you, and for nothing else. ".repeat(12)}
      controls={[{ title: "I agree" }, { title: "I do not agree", color: "error" }, { title: "Read it later", variant: "outlined" }]}
    >
      <p style={{ margin: 0 }}>{"The answers stay on this device until you send them. ".repeat(10)}</p>
    </Layout>
  ),

  busy: () => (
    <Layout title="Sending your answers" description="This takes a moment." progress={true} />
  ),

  way: () => {
    const query = new URLSearchParams(window.location.search);
    const kind = query.get("kind") || "bar";
    const of = Math.max(2, Number(query.get("of")) || 5);
    const asked = ["What should we call you?", "Where do you live?", "What do you do?", "How did you hear about us?", "Anything else?"];
    const questions = Array.from({ length: of }, (_, index) => asked[index % asked.length]);
    const [at, setAt] = React.useState(0);
    const [arrived, setArrived] = React.useState(undefined);
    const [answers, setAnswers] = React.useState(questions.map(() => ""));
    const keep = (value) => setAnswers(now => now.map((old, index) => (index === at ? (value ?? "") : old)));
    const Question = () => {
      const [value, setValue] = React.useState(answers[at]);
      return (
        <Layout
          title={questions[at]}
          progress={{ step: at + 1, of, kind }}
          arrived={arrived}
          answer={{ value }}
          actionAnswer={(sent) => { keep(sent); setArrived(undefined); setAt(Math.min(questions.length - 1, at + 1)); }}
          actionBack={at > 0 ? (now) => { keep(now); setArrived("back"); setAt(at - 1); } : undefined}
        >
          <input className="asya-field" aria-label={questions[at]} value={value} onChange={(event) => setValue(event.target.value)} />
        </Layout>
      );
    };
    // A new screen for each question, as a flow shows them.
    return <Question key={`${at}:${arrived}`} />;
  },

  far: () => {
    const of = Math.max(2, Number(new URLSearchParams(window.location.search).get("of")) || 9);
    // One step past the last: every step is behind.
    const [step, setStep] = React.useState(1);
    const done = step > of;
    const kinds = ["bar", "steps", "dots", "count", "ring"];
    const controls = React.useMemo(() => [
      { title: "Next", action: () => setStep(now => Math.min(of + 1, now + 1)) },
      { title: "Back", action: () => setStep(now => Math.max(1, now - 1)) }
    ], []);
    return (
      <Layout title="How far" description="One place among the steps, said in five ways. The buttons move it." controls={controls}>
        <div style={{ display: "grid", rowGap: "1.25rem" }}>
          {kinds.map(kind => (
            <div key={kind} style={{ display: "grid", gridTemplateColumns: "4rem 1fr", alignItems: "center", columnGap: "1rem" }}>
              <span className="asya-label" style={{ margin: 0 }}>{kind}</span>
              {/* A frame inside the frame is content: only its line of how far is given. A new
                  frame for each step, as a flow shows a new screen: it starts from the one before. */}
              <Layout key={step} progress={done ? { value: 1, of, kind } : { step, of, kind }} />
            </div>
          ))}
        </div>
      </Layout>
    );
  },

  steps: () => {
    const form = React.useMemo(() => ({}), []);
    const step = React.useRef(1);
    const go = (by) => () => {
      step.current = Math.min(5, Math.max(1, step.current + by));
      form.setTitle(`Question ${step.current} of 5`);
      form.setProgress(step.current / 5);
    };
    return (
      <Layout
        form={form}
        title="Question 1 of 5"
        description="The buttons change this screen through the form object."
        progress={0.2}
        controls={[{ title: "Next", action: go(1) }, { title: "Back", action: go(-1) }]}
      />
    );
  }
};

export default () => {
  const name = new URLSearchParams(window.location.search).get("show") || "question";
  const Show = shows[name] || shows.question;
  return <Show />;
}
