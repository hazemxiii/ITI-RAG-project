interface Props {
  word: string;
  data: {
    meaning: string;
    wordType: string;
    root: string;
    grammaticalParsing: string;
  };
}

export default function WordCard({ word, data }: Props) {
  return (
    <div className="rounded-xl border border-border bg-surface/50 backdrop-blur-sm p-4 shadow-md hover:border-primary/30 transition-all">
      <h3 className="mb-4 text-lg font-semibold text-white">{word}</h3>

      <dl className="space-y-3 text-sm">
        <div>
          <dt className="font-medium text-muted-foreground">Meaning</dt>
          <dd className="text-gray-200">{data.meaning}</dd>
        </div>

        <div>
          <dt className="font-medium text-muted-foreground">Word Type</dt>
          <dd className="text-gray-200">{data.wordType}</dd>
        </div>

        <div>
          <dt className="font-medium text-muted-foreground">Root</dt>
          <dd className="text-gray-200">{data.root}</dd>
        </div>

        <div>
          <dt className="font-medium text-muted-foreground">
            Grammatical Parsing
          </dt>
          <dd className="text-gray-200">{data.grammaticalParsing}</dd>
        </div>
      </dl>
    </div>
  );
}
