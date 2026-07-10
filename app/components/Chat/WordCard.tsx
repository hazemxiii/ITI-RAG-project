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
    <div className="rounded-xl border bg-card p-4">
      <h3 className="mb-4 text-lg font-semibold">{word}</h3>

      <dl className="space-y-3 text-sm">
        <div>
          <dt className="font-medium text-muted-foreground">Meaning</dt>
          <dd>{data.meaning}</dd>
        </div>

        <div>
          <dt className="font-medium text-muted-foreground">Word Type</dt>
          <dd>{data.wordType}</dd>
        </div>

        <div>
          <dt className="font-medium text-muted-foreground">Root</dt>
          <dd>{data.root}</dd>
        </div>

        <div>
          <dt className="font-medium text-muted-foreground">
            Grammatical Parsing
          </dt>
          <dd>{data.grammaticalParsing}</dd>
        </div>
      </dl>
    </div>
  );
}
