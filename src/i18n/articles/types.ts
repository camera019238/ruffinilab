export interface LocalizedExampleCopy {
  label: string;
  problem: string;
  stepsLatex: string[];
  conclusion: string;
}

export interface LocalizedSectionCopy {
  title: string;
  lead: string;
  paragraphs: string[];
  keyPoints?: string[];
  examples: Record<string, LocalizedExampleCopy>;
}

export interface LocalizedArticleCopy {
  kicker: string;
  title: string;
  subtitle: string;
  tocTitle: string;
  tryInSolverLabel: string;
  exampleBadge: string;
  stepsTitle: string;
  conclusionTitle: string;
  sections: {
    ruffini: LocalizedSectionCopy;
    horner: LocalizedSectionCopy;
    remainder: LocalizedSectionCopy;
    factor: LocalizedSectionCopy;
    rational: LocalizedSectionCopy;
    vieta: LocalizedSectionCopy;
  };
}
