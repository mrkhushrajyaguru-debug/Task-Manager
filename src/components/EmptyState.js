import Icon from './Icon';

/** EmptyState – friendly message when there is nothing to show. */
export default function EmptyState({ hasTasks, hasFilters, onResetFilters }) {
  if (hasTasks && hasFilters) {
    return (
      <div className="empty-state">
        <div className="empty-icon">
          <Icon name="search" size={28} />
        </div>
        <h3>No matching tasks</h3>
        <p>Try a different search term or filter.</p>
        <button type="button" className="btn btn-ghost" onClick={onResetFilters}>
          Clear filters
        </button>
      </div>
    );
  }
  return (
    <div className="empty-state">
      <div className="empty-icon">
        <Icon name={hasTasks ? 'checkCircle' : 'inbox'} size={28} />
      </div>
      <h3>{hasTasks ? 'All caught up! 🎉' : 'No tasks yet'}</h3>
      <p>{hasTasks ? 'Nothing left in this view. Enjoy your free time.' : 'Add your first task above to get started.'}</p>
    </div>
  );
}
