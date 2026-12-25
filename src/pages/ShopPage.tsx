import { useEffect } from 'react';
import './Subpage.css';

export function ShopPage() {
  useEffect(() => {
    document.documentElement.classList.add('is-subpage');
    return () => {
      document.documentElement.classList.remove('is-subpage');
    };
  }, []);

  return (
    <main className="sp-shop-only" id="top">
      <img
        className="sp-shop-only-img"
        src="/images/shop-coming-soon.jpg"
        alt="Thrfts & Fts by Hershe — Coming Soon"
        width={1080}
        height={1350}
        decoding="async"
      />
    </main>
  );
}
