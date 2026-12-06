import { useEffect, useState } from "react";
import "./PerfumeManager.css";
import { API_URL } from "../../config";

type Variant = {
  sku?: string;
  volumeMl: number;
  priceCents: number;
  stock: number;
};

type Perfume = {
  _id?: string;
  slug?: string;
  name: string;
  brand: string;
  description?: string;
  olfactoryFamilies?: string[];
  genderTarget?: "unisex" | "femme" | "homme";
  concentration?: string;
  topNotes?: string[];
  heartNotes?: string[];
  baseNotes?: string[];
  images?: string[];
  priceCents: number;
  stock?: number;
  variants?: Variant[];
  base64Images?: string[];
};

export default function PerfumeManager() {
  const [items, setItems] = useState<Perfume[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<Perfume | null>(null);

  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${localStorage.getItem("yulishop_token")}`,
  };

  // Load perfumes
  async function load() {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/perfumes?search=${encodeURIComponent(q)}`, { headers });
      const data = await res.json();
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to load perfumes:", err);
      setItems([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  // Delete perfume
  async function handleDelete(id: string) {
    console.log("Deleting perfume with ID:", headers);
    if (!window.confirm("Delete this perfume?")) return;
    try {
      await fetch(`${API_URL}/api/perfumes/${id}`, {
        method: "DELETE",
        headers,
      });
      load();
    } catch (err) {
      console.error("Delete failed:", err);
    }
  }

  // Save perfume (create or update)
  async function handleSave(p: Perfume) {
    console.log("Saving perfume:", p, headers);
    try {
      const method = p._id ? "PUT" : "POST";
      const url = p._id
        ? `${API_URL}/api/perfumes/${p._id}`
        : `${API_URL}/api/perfumes`;

      const res = await fetch(url, {
        method,
        headers,
        body: JSON.stringify(p),
      });

      if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg || "Save failed");
      }

      setEditing(null);
      load();
    } catch (err) {
      console.error("Save failed:", err);
      alert("Error saving perfume");
    }
  }

  // Convert file to base64
  function fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  // Handle drag and drop
  function handleDragOver(e: React.DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.classList.add("pm__dropzone--active");
  }

  function handleDragLeave(e: React.DragEvent) {
    e.preventDefault();
    e.currentTarget.classList.remove("pm__dropzone--active");
  }

  async function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.classList.remove("pm__dropzone--active");

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      const file = files[0];
      if (!file.type.startsWith("image/")) {
        alert("Please drop an image file");
        return;
      }
      const base64 = await fileToBase64(file);
      if (editing) {
        setEditing({ ...editing, base64Images: [...(editing.base64Images || []), base64] });
      }
    }
  }

  function handleFileInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.currentTarget.files;
    if (files && files.length > 0 && editing) {
      fileToBase64(files[0]).then((base64) => {
        setEditing({ ...editing, base64Images: [...(editing.base64Images || []), base64] });
      });
    }
  }

  // Empty template
  function emptyPerfume(): Perfume {
    return {
      name: "",
      brand: "",
      slug: "",
      description: "",
      priceCents: 0,
      stock: 0,
      concentration: "",
      variants: [],
      olfactoryFamilies: [],
      genderTarget: "unisex",
      topNotes: [],
      heartNotes: [],
      baseNotes: [],
      base64Images: [],
    };
  }

  return (
    
    <div className="pm">
      <h1 className="pm__title">Perfume Manager (Admin)</h1>

      <div className="pm__toolbar">
        <input
          type="text"
          placeholder="Search by name or brand"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <button className="pm__btn" onClick={load}>
          Search
        </button>
        <button
          className="pm__btn pm__btn--ghost"
          onClick={() => setEditing(emptyPerfume())}
        >
          ➕ Add Perfume
        </button>
      </div>

      {loading ? (
        <div className="pm__empty">Loading…</div>
      ) : items.length === 0 ? (
        <div className="pm__empty">No perfumes found</div>
      ) : (
        <table className="pm__table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Brand</th>
              <th>Slug</th>
              <th>Variants</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((p) => (
              <tr key={p._id}>
                <td>{p.name}</td>
                <td>{p.brand}</td>
                <td>{p.slug}</td>
                <td>
                  <div className="pm__chips">
                    {p.variants?.map((v, i) => (
                      <span key={i} className="pm__chip">
                        {v.volumeMl}ml • {(v.priceCents / 100).toFixed(2)}€ • stock {v.stock}
                      </span>
                    ))}
                  </div>
                </td>
                <td>
                  <div className="pm__row-actions">
                    <button className="pm__icon-btn" onClick={() => setEditing(p)}>
                      ✏️
                    </button>
                    <button
                      className="pm__icon-btn pm__danger"
                      onClick={() => handleDelete(p._id!)}
                    >
                      🗑️
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {editing && (
        <div className="pm__card">
          <h3>{editing._id ? "Edit Perfume" : "Add Perfume"}</h3>

          <div className="pm__grid">
            <div className="pm__field">
              <label>Name</label>
              <input
                value={editing.name}
                placeholder="e.g., Chanel No. 5"
                onChange={(e) =>
                  setEditing({ ...editing, name: e.target.value })
                }
              />
            </div>
            <div className="pm__field">
              <label>Brand</label>
              <input
                value={editing.brand}
                placeholder="e.g., Chanel"
                onChange={(e) =>
                  setEditing({ ...editing, brand: e.target.value })
                }
              />
            </div>
            <div className="pm__field">
              <label>Slug</label>
              <input
                value={editing.slug}
                placeholder="e.g., chanel-no-5"
                onChange={(e) =>
                  setEditing({ ...editing, slug: e.target.value })
                }
              />
            </div>
            <div className="pm__field">
              <label>Concentration</label>
              <select
                value={editing.concentration || "eau-de-parfum"}
                onChange={(e) =>
                  setEditing({ ...editing, concentration: e.target.value })
                }
              >
                <option value="eau-de-cologne">Eau de Cologne</option>
                <option value="eau-de-toilette">Eau de Toilette</option>
                <option value="eau-de-parfum">Eau de Parfum</option>
                <option value="parfum">Parfum</option>
              </select>
            </div>
            <div className="pm__field">
              <label>Price (€)</label>
              <input
                type="number"
                placeholder="0.00"
                step="0.01"
                value={(editing.priceCents / 100).toFixed(2)}
                onChange={(e) =>
                  setEditing({ ...editing, priceCents: Math.round(Number(e.target.value) * 100) })
                }
              />
            </div>
            <div className="pm__field">
              <label>Stock</label>
              <input
                type="number"
                placeholder="0"
                value={editing.stock || 0}
                onChange={(e) =>
                  setEditing({ ...editing, stock: Number(e.target.value) })
                }
              />
            </div>
            <div className="pm__field">
              <label>Gender Target</label>
              <select
                value={editing.genderTarget || "unisex"}
                onChange={(e) =>
                  setEditing({ ...editing, genderTarget: e.target.value as "unisex" | "femme" | "homme" })
                }
              >
                <option value="unisex">Unisex</option>
                <option value="femme">For Her</option>
                <option value="homme">For Him</option>
              </select>
            </div>
            <div className="pm__field pm__grid--full">
              <label>Description</label>
              <textarea
                value={editing.description}
                onChange={(e) =>
                  setEditing({ ...editing, description: e.target.value })
                }
                placeholder="Add a detailed description of the perfume..."
                rows={4}
              />
            </div>
            <div className="pm__field pm__grid--full">
              <label>Olfactory Families (comma-separated)</label>
              <input
                value={editing.olfactoryFamilies?.join(", ") || ""}
                onChange={(e) =>
                  setEditing({ ...editing, olfactoryFamilies: e.target.value.split(",").map(s => s.trim()) })
                }
                placeholder="e.g., Floral, Woody, Citrus"
              />
            </div>
            <div className="pm__field pm__grid--full">
              <label>Top Notes (comma-separated)</label>
              <input
                value={editing.topNotes?.join(", ") || ""}
                onChange={(e) =>
                  setEditing({ ...editing, topNotes: e.target.value.split(",").map(s => s.trim()) })
                }
                placeholder="e.g., Bergamot, Lemon, Pink Pepper"
              />
            </div>
            <div className="pm__field pm__grid--full">
              <label>Heart Notes (comma-separated)</label>
              <input
                value={editing.heartNotes?.join(", ") || ""}
                onChange={(e) =>
                  setEditing({ ...editing, heartNotes: e.target.value.split(",").map(s => s.trim()) })
                }
                placeholder="e.g., Rose, Jasmine, Gardenia"
              />
            </div>
            <div className="pm__field pm__grid--full">
              <label>Base Notes (comma-separated)</label>
              <input
                value={editing.baseNotes?.join(", ") || ""}
                onChange={(e) =>
                  setEditing({ ...editing, baseNotes: e.target.value.split(",").map(s => s.trim()) })
                }
                placeholder="e.g., Sandalwood, Musk, Cedarwood"
              />
            </div>
            <div className="pm__field pm__grid--full">
              <label>Images</label>
              <div
                className="pm__dropzone"
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
              >
                <div style={{ textAlign: "center", padding: "24px" }}>
                  <div style={{ fontSize: "32px", marginBottom: "8px" }}>📸</div>
                  <p style={{ margin: "0 0 8px 0", color: "#fff" }}>
                    Drag and drop an image here
                  </p>
                  <p style={{ margin: "0 0 12px 0", fontSize: "12px", opacity: 0.6 }}>
                    or
                  </p>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileInputChange}
                    style={{ display: "none" }}
                    id="image-file-input"
                  />
                  <label
                    htmlFor="image-file-input"
                    style={{
                      display: "inline-block",
                      padding: "8px 16px",
                      backgroundColor: "#d4af37",
                      color: "#000",
                      borderRadius: "6px",
                      cursor: "pointer",
                      fontSize: "13px",
                      fontWeight: 600,
                    }}
                  >
                    Click to browse
                  </label>
                </div>
              </div>
              {editing.base64Images && editing.base64Images.length > 0 && (
                <div style={{ marginTop: 12, display: "flex", gap: "12px", flexWrap: "wrap" }}>
                  {editing.base64Images.map((img, i) => (
                    <div key={i} style={{ position: "relative" }}>
                      <img
                        src={img}
                        alt="Preview"
                        style={{
                          maxWidth: "100px",
                          maxHeight: "100px",
                          borderRadius: "6px",
                          border: "2px solid #d4af37",
                        }}
                      />
                      <button
                        onClick={() => {
                          const images = editing.base64Images!.filter((_, idx) => idx !== i);
                          setEditing({ ...editing, base64Images: images });
                        }}
                        style={{
                          position: "absolute",
                          top: "-8px",
                          right: "-8px",
                          background: "#c41e3a",
                          border: "none",
                          color: "#fff",
                          borderRadius: "50%",
                          width: "24px",
                          height: "24px",
                          cursor: "pointer",
                          fontSize: "12px",
                        }}
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <h4 style={{ marginTop: 12 }}>Variants</h4>
          <div className="pm__variants">
            {(editing.variants || []).map((v, i) => (
              <div className="pm__variant-row" key={i}>
                <input
                  placeholder="SKU"
                  value={v.sku || ""}
                  onChange={(e) => {
                    const variants = [...(editing.variants || [])];
                    variants[i] = { ...variants[i], sku: e.target.value };
                    setEditing({ ...editing, variants });
                  }}
                />
                <input
                  type="number"
                  placeholder="Volume (ml)"
                  value={v.volumeMl}
                  onChange={(e) => {
                    const variants = [...(editing.variants || [])];
                    variants[i] = {
                      ...variants[i],
                      volumeMl: Number(e.target.value),
                    };
                    setEditing({ ...editing, variants });
                  }}
                />
                <input
                  type="number"
                  placeholder="Price (cents)"
                  value={v.priceCents}
                  onChange={(e) => {
                    const variants = [...(editing.variants || [])];
                    variants[i] = {
                      ...variants[i],
                      priceCents: Number(e.target.value),
                    };
                    setEditing({ ...editing, variants });
                  }}
                />
                <input
                  type="number"
                  placeholder="Stock"
                  value={v.stock}
                  onChange={(e) => {
                    const variants = [...(editing.variants || [])];
                    variants[i] = {
                      ...variants[i],
                      stock: Number(e.target.value),
                    };
                    setEditing({ ...editing, variants });
                  }}
                />
                <button
                  className="pm__icon-btn pm__danger"
                  onClick={() => {
                    const variants = [...(editing.variants || [])];
                    variants.splice(i, 1);
                    setEditing({ ...editing, variants });
                  }}
                >
                  ❌
                </button>
              </div>
            ))}
            <button
              className="pm__btn"
              onClick={() =>
                setEditing({
                  ...editing,
                  variants: [
                    ...(editing.variants || []),
                    { sku: "", volumeMl: 0, priceCents: 0, stock: 0 },
                  ],
                })
              }
            >
              ➕ Add Variant
            </button>
          </div>

          <div className="pm__actions">
            <button className="pm__btn" onClick={() => handleSave(editing)}>
              Save
            </button>
            <button className="pm__btn pm__btn--ghost" onClick={() => setEditing(null)}>
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
