export default function Loading() {
  return (
    <div aria-label="Cargando" className="loading-page" role="status">
      <span className="loading-line" />
      <span className="loading-line loading-line-wide" />
      <span className="loading-block" />
    </div>
  );
}
