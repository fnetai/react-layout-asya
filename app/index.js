import React from "react";

import Layout from "../src";

// A page to look at the frame with: open it with ?show=<name>, at any size and either way up.
//   welcome   a screen with nothing to answer
//   question  a question with a field and two buttons (the default)
//   choice    a question answered by picking
//   long      more text than fits: the screen scrolls
//   busy      something is going on
//   steps     how far, as a number, changed by the buttons through the form object
const field = {
  font: "inherit",
  fontSize: "max(1rem, 1.25em)",
  width: "100%",
  padding: "0.5rem 0",
  border: 0,
  borderBottom: "2px solid var(--asya-line)",
  borderRadius: 0,
  background: "transparent",
  color: "inherit",
  outline: "none"
};

const option = {
  font: "inherit",
  textAlign: "left",
  width: "100%",
  minHeight: "3rem",
  padding: "0.75rem 1rem",
  marginBottom: "0.5rem",
  border: 0,
  borderRadius: "var(--asya-radius)",
  background: "var(--asya-quiet)",
  color: "inherit",
  cursor: "pointer"
};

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
        <input style={field} placeholder="Type your answer here" autoComplete="given-name"
          value={value} onChange={(event) => setValue(event.target.value)} />
      </Layout>
    );
  },

  choice: () => (
    <Layout
      title="How did you hear about us?"
      progress={0.4}
      controls={[{ title: "Next" }, { title: "Skip", variant: "text" }]}
    >
      {["A friend told me", "I searched for it", "I saw it in a shop", "Something else"].map(text => (
        <button key={text} type="button" style={option}>{text}</button>
      ))}
    </Layout>
  ),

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
