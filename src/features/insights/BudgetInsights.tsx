import type { BudgetInsight } from './budgetInsights';

type BudgetInsightsProps = {
  insights: BudgetInsight[];
};

export function BudgetInsights({ insights }: BudgetInsightsProps) {
  return (
    <section className="insights-section">
      <div className="section-header">
        <div>
          <h2>Инсайты</h2>
          <p className="section-subtitle">
            Автоматические выводы по выбранному периоду
          </p>
        </div>
      </div>

      <div className="insights-grid">
        {insights.map((insight) => (
          <article className="insight-card" key={insight.id}>
            <h3>{insight.title}</h3>
            <p>{insight.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}