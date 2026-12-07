import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../Navbar/Navbar";
import { http } from "../../api/http";
import yuliFallback from "../../image/yuli.png";
import "./Review.css";

// Only the fields this page needs from GET /api/perfumes
type Perfume = {
  _id: string;
  name: string;
  slug: string;
  brand: string;
  images?: string[];
  ratingAvg?: number;
  ratingCount?: number;
};

function Stars({ value }: { value: number }) {
  const full = Math.round(value);
  return (
    <span className="rv-stars" aria-label={`${value.toFixed(1)} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (n <= full ? "★" : "☆")).join("")}
    </span>
  );
}

export default function ReviewPage() {
  const [perfumes, setPerfumes] = useState<Perfume[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // sort=rating: the backend returns the best rated perfumes first
    http<Perfume[]>("/perfumes?sort=rating&limit=100")
      .then(setPerfumes)
      .catch((e) => setError(e instanceof Error ? e.message : "Could not load reviews"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <Navbar />
      <main className="rv-page">
        <h1>Customer reviews</h1>
        <p className="rv-intro">See what our customers think. Click a perfume to read or write a review.</p>

        {loading && <p>Loading…</p>}
        {error && <p className="rv-error">Error: {error}</p>}
        {!loading && !error && perfumes.length === 0 && <p>No perfumes yet.</p>}

        <ul className="rv-list">
          {perfumes.map((p) => (
            <li key={p._id} className="rv-card">
              <Link to={`/product/${p.slug}`} className="rv-link">
                <img src={p.images?.[0] || yuliFallback} alt={p.name} className="rv-img" />
                <div className="rv-info">
                  <strong className="rv-name">{p.name}</strong>
                  <span className="rv-brand">{p.brand}</span>
                  {p.ratingCount ? (
                    <span className="rv-rating">
                      <Stars value={p.ratingAvg ?? 0} /> {(p.ratingAvg ?? 0).toFixed(1)} ({p.ratingCount}{" "}
                      {p.ratingCount === 1 ? "review" : "reviews"})
                    </span>
                  ) : (
                    <span className="rv-none">No reviews yet – be the first!</span>
                  )}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </main>
    </>
  );
}