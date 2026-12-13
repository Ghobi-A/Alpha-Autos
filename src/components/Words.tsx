import { Fragment } from "react";

/** Splits text into word spans in the markup itself (so prerender and hydration agree);
 *  GSAP animates the inner spans. Assistive tech reads one plain copy of the sentence
 *  (aria-label is not allowed on a plain span, so the copy is real, visually hidden text). */
export default function Words({ text, className = "" }: { text: string; className?: string }) {
  return (
    <span className={`words ${className}`}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.split(" ").map((word, i) => (
          <Fragment key={i}><span className="word"><span className="word-inner">{word}</span></span>{" "}</Fragment>
        ))}
      </span>
    </span>
  );
}
