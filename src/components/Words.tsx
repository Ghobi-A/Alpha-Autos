import { Fragment } from "react";

/** Splits text into word spans in the markup itself (so prerender and hydration agree);
 *  GSAP animates the inner spans. Screen readers get the plain sentence. */
export default function Words({ text, className = "" }: { text: string; className?: string }) {
  return (
    <span className={`words ${className}`} aria-label={text}>
      {text.split(" ").map((word, i) => (
        <Fragment key={i}><span className="word" aria-hidden="true"><span className="word-inner">{word}</span></span>{" "}</Fragment>
      ))}
    </span>
  );
}
