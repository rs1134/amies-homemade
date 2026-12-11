export interface CategoryTile {
  key: string;
  label: string;
  image: string;
  href: string;
  active: boolean;
}

const thumb = (url: string) =>
  url.includes('ik.imagekit.io') ? `${url.split('?')[0]}?tr=w-160,h-160,c-at_max,q-80,f-auto` : url;

// Shop-page header: big title, wavy underline, one-line subtitle and a row of
// category tiles (small photo + label). The active tile gets a dark outline.
export default function CategoryTiles({ title, subtitle, tiles, onSelect }: {
  title: string;
  subtitle: string;
  tiles: CategoryTile[];
  onSelect: (key: string) => void;
}) {
  return (
    <div className="mb-10 sm:mb-14 text-center">
      <h2 className="serif font-extrabold uppercase tracking-tight text-[#4A3728] text-4xl sm:text-6xl leading-none">{title}</h2>
      <svg className="mx-auto mt-3" width="190" height="14" viewBox="0 0 190 14" fill="none" aria-hidden="true">
        <path d="M4 9C26 2 46 2 72 8s52 6 78-1c14-4 27-3 36 0" stroke="#F14E4E" strokeWidth="5" strokeLinecap="round" />
      </svg>
      <p className="mt-5 text-base sm:text-xl text-[#4A3728]/80 max-w-2xl mx-auto px-2">{subtitle}</p>

      <nav aria-label="Shop categories" className="mt-8 sm:mt-10 -mx-4 px-4 sm:mx-0 sm:px-0">
        <ul className="flex gap-3 sm:gap-4 overflow-x-auto sm:overflow-visible sm:flex-wrap sm:justify-center scrollbar-hide pb-1 snap-x">
          {tiles.map(t => (
            <li key={t.key} className="shrink-0 snap-start">
              <a
                href={t.href}
                onClick={(e) => { e.preventDefault(); onSelect(t.key); }}
                aria-current={t.active ? 'page' : undefined}
                className={`flex items-center gap-3 sm:gap-4 rounded-2xl bg-white pl-2.5 pr-5 py-2.5 border-2 transition-shadow hover:shadow-md ${t.active ? 'border-[#4A3728]' : 'border-transparent shadow-sm'}`}
              >
                <img src={thumb(t.image)} alt="" width={56} height={56} loading="lazy" decoding="async" className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl object-cover bg-[#FFF9F0]" />
                <span className="serif font-extrabold uppercase text-[#4A3728] text-sm sm:text-lg whitespace-nowrap">{t.label}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
