import React from 'react';

export interface EditorialMixSegment {
  text: string;
  variant?: 'sans' | 'italic' | 'accent';
}

export interface EditorialMixTextProps {
  text?: string;
  segments?: EditorialMixSegment[];
  /**
   * Automatically split untagged titles on " — " or ": " so the descriptive
   * suffix renders in Newsreader thin italic without mutating source data.
   */
  autoSplitDelimiters?: boolean;
  className?: string;
}

const HANGUL_REGEX = /[\uAC00-\uD7AF\u1100-\u11FF\u3130-\u318F]/;

function parseInlineMarkers(input: string): EditorialMixSegment[] {
  const result: EditorialMixSegment[] = [];
  const tokenRegex = /\*\*([^*]+)\*\*|\*([^*]+)\*/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      result.push({ text: input.slice(lastIndex, match.index), variant: 'sans' });
    }
    if (match[1] !== undefined) {
      result.push({ text: match[1], variant: 'accent' });
    } else if (match[2] !== undefined) {
      result.push({ text: match[2], variant: 'italic' });
    }
    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < input.length) {
    result.push({ text: input.slice(lastIndex), variant: 'sans' });
  }

  return result;
}

function splitUntaggedTitle(input: string): EditorialMixSegment[] {
  const slashIdx = input.indexOf(' // ');
  if (slashIdx !== -1) {
    return [
      { text: input.slice(0, slashIdx + 4), variant: 'sans' },
      { text: input.slice(slashIdx + 4), variant: 'italic' },
    ];
  }
  const dashIdx = input.indexOf(' — ');
  if (dashIdx !== -1) {
    return [
      { text: input.slice(0, dashIdx + 3), variant: 'sans' },
      { text: input.slice(dashIdx + 3), variant: 'italic' },
    ];
  }
  const colonIdx = input.indexOf(': ');
  if (colonIdx !== -1) {
    return [
      { text: input.slice(0, colonIdx + 2), variant: 'sans' },
      { text: input.slice(colonIdx + 2), variant: 'italic' },
    ];
  }
  return [{ text: input, variant: 'sans' }];
}

/**
 * Reusable zero-IP EditorialMixText primitive (CAPITAL-RESOURCES ready).
 * Pairs Space Grotesk display sans with Newsreader thin italic (*italic*) and
 * #5322FF Newsreader thin italic (**accent**). Automatically guards Hangul
 * spans with upright light Pretendard to avoid faux-oblique distortion.
 */
export const EditorialMixText: React.FC<EditorialMixTextProps> = ({
  text,
  segments,
  autoSplitDelimiters = false,
  className,
}) => {
  const resolvedSegments: EditorialMixSegment[] = React.useMemo(() => {
    if (segments && segments.length > 0) return segments;
    if (!text) return [];
    const hasMarkers = /\*\*[^*]+\*\*|\*[^*]+\*/.test(text);
    if (hasMarkers) return parseInlineMarkers(text);
    if (autoSplitDelimiters) return splitUntaggedTitle(text);
    return [{ text, variant: 'sans' }];
  }, [text, segments, autoSplitDelimiters]);

  return (
    <span className={className}>
      {resolvedSegments.map((seg, idx) => {
        if (!seg.variant || seg.variant === 'sans') {
          return <React.Fragment key={idx}>{seg.text}</React.Fragment>;
        }

        const containsHangul = HANGUL_REGEX.test(seg.text);
        if (containsHangul) {
          return (
            <span
              key={idx}
              className={`type-editorial-kr-emphasis ${
                seg.variant === 'accent' ? 'text-[#5322FF]' : ''
              }`}
            >
              {seg.text}
            </span>
          );
        }

        return (
          <em
            key={idx}
            className={
              seg.variant === 'accent' ? 'type-editorial-accent' : 'type-editorial-italic'
            }
          >
            {seg.text}
          </em>
        );
      })}
    </span>
  );
};
