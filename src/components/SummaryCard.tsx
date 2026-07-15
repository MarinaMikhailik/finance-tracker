type SummaryCardProps = {
  title: string;
  value: string;
};

export function SummaryCard({ title, value }: SummaryCardProps) {
  return (
    <div className="summary-card">
      <span>{title}</span>
      <strong>{value}</strong>
    </div>
  );
}