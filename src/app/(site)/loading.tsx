export default function SiteLoading() {
  return (
    <main aria-busy="true" aria-label="Loading travel catalogue" className="catalog-page" id="main-content">
      <div className="container-shell catalog-loading">
        <span className="sr-only">Loading travel information…</span>
        <div className="catalog-loading__line catalog-loading__line--short" />
        <div className="catalog-loading__line catalog-loading__line--title" />
        <div className="catalog-loading__line catalog-loading__line--copy" />
        <div className="catalog-loading__cards">
          {[0, 1, 2].map((item) => <div className="catalog-loading__card" key={item} />)}
        </div>
      </div>
    </main>
  );
}
