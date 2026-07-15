type PaginationProps = {
  totalItems: number;
  currentPage: number;
  pageSize: number;
  pageSizeOptions?: number[];
  onChangePage: (page: number) => void;
  onChangePageSize: (pageSize: number) => void;
};

export function Pagination({
  totalItems,
  currentPage,
  pageSize,
  pageSizeOptions = [10, 25, 50],
  onChangePage,
  onChangePageSize,
}: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

  const safeCurrentPage = Math.min(currentPage, totalPages);

  const startItem = totalItems === 0 ? 0 : (safeCurrentPage - 1) * pageSize + 1;
  const endItem = Math.min(safeCurrentPage * pageSize, totalItems);

  return (
    <div className="pagination">
      <div className="pagination-info">
        Показано {startItem}–{endItem} из {totalItems}
      </div>

      <div className="pagination-controls">
        <label className="pagination-page-size">
          На странице

          <select
            value={pageSize}
            onChange={(event) => onChangePageSize(Number(event.target.value))}
          >
            {pageSizeOptions.map((option) => (
              <option value={option} key={option}>
                {option}
              </option>
            ))}
          </select>
        </label>

        <button
          className="pagination-button"
          type="button"
          disabled={safeCurrentPage <= 1}
          onClick={() => onChangePage(safeCurrentPage - 1)}
        >
          ← Назад
        </button>

        <span className="pagination-current">
          Страница {safeCurrentPage} из {totalPages}
        </span>

        <button
          className="pagination-button"
          type="button"
          disabled={safeCurrentPage >= totalPages}
          onClick={() => onChangePage(safeCurrentPage + 1)}
        >
          Вперёд →
        </button>
      </div>
    </div>
  );
}