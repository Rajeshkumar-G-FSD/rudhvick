'use client';
// Site-wide text animations (React Bits): SplitText for headings, BlurText for sub-text, TextType for small labels.
import SplitText from './SplitText';
import BlurText from './BlurText';
import TextType from './TextType';

type Align = 'left' | 'center' | 'right';

/** Headings: letters rise in one by one; letters lift under the mouse. */
export function AnimHeading({ text, as = 'h2', align = 'left', className = '' }: { text: string; as?: string; align?: Align; className?: string }) {
  return (
    <SplitText
      text={text}
      tag={as}
      className={`anim-heading ${className}`}
      effect="rise"
      splitType="chars"
      delay={text.length > 40 ? 25 : 50}
      duration={1.25}
      staggerFrom="start"
      trigger="view"
      hoverEffect="lift"
      threshold={0.1}
      rootMargin="-100px"
      textAlign={align}
    />
  );
}

/** Sub-text under headings: words fade in from blur, top to bottom. Long text animates faster so it never drags. */
export function AnimText({ text, align = 'left', className = '' }: { text: string; align?: Align; className?: string }) {
  const words = text.split(/\s+/).filter(Boolean).length;
  return (
    <BlurText
      text={text}
      effect="blur"
      animateBy="words"
      direction="top"
      staggerFrom="start"
      trigger="view"
      delay={Math.max(25, Math.min(200, Math.round(2400 / Math.max(1, words))))}
      stepDuration={0.35}
      blur={10}
      distance={words > 12 ? 20 : 50}
      className={`anim-text ${align === 'center' ? 'anim-center' : align === 'right' ? 'anim-right' : ''} ${className}`}
    />
  );
}

/** Small labels: types each phrase, deletes it, then types the next. */
export function AnimType({ text, as = 'span', className = '' }: { text: string | string[]; as?: string; className?: string }) {
  return (
    <TextType
      as={as}
      text={text}
      typingSpeed={75}
      pauseDuration={1500}
      deletingSpeed={50}
      deleteMode="backspace"
      typeEffect="none"
      mistakes={0}
      cursorStyle="underscore"
      cursorGlide
      showCursor
      cursorColor="currentColor"
      prefixColor="currentColor"
      cursorBlinkDuration={0.5}
      cursorCharacter="_"
      prefix=""
      className={className}
    />
  );
}
